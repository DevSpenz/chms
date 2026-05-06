import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const asOfDate = searchParams.get('asOf') ? new Date(searchParams.get('asOf')!) : new Date()

    // ASSETS (Current Assets - Cash, Bank Accounts)
    const [bankAccounts, accountsReceivable] = await Promise.all([
      db.bankAccount.findMany({ where: { isActive: true } }),
      db.transaction.groupBy({
        by: ['type'],
        where: {
          type: 'INCOME',
          date: { lte: asOfDate }
        },
        _sum: { amount: true }
      })
    ])

    // Get all fund balances
    const funds = await db.fund.findMany({ where: { isActive: true } })
    const fundBalances = await Promise.all(
      funds.map(async (fund) => {
        const [income, expense] = await Promise.all([
          db.transaction.aggregate({
            where: { fundId: fund.id, type: 'INCOME', date: { lte: asOfDate } },
            _sum: { amount: true }
          }),
          db.transaction.aggregate({
            where: { fundId: fund.id, type: 'EXPENSE', date: { lte: asOfDate } },
            _sum: { amount: true }
          })
        ])
        return {
          id: fund.id,
          name: fund.name,
          type: fund.type,
          balance: (income._sum.amount || 0) - (expense._sum.amount || 0)
        }
      })
    )

    // Fixed Assets (from Asset model)
    const fixedAssets = await db.asset.aggregate({
      where: { status: 'ACTIVE' },
      _sum: { currentValue: true }
    })

    // LIABILITIES (simplified - would expand for real accounting)
    const liabilities = {
      accountsPayable: 0, // Would track from purchase orders
      accruedExpenses: 0,
      total: 0
    }

    // EQUITY
    const totalIncome = await db.transaction.aggregate({
      where: { type: 'INCOME', date: { lte: asOfDate } },
      _sum: { amount: true }
    })
    const totalExpense = await db.transaction.aggregate({
      where: { type: 'EXPENSE', date: { lte: asOfDate } },
      _sum: { amount: true }
    })

    const retainedEarnings = (totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0)

    const equity = {
      retainedEarnings,
      totalContributions: totalIncome._sum.amount || 0,
      total: retainedEarnings + (totalIncome._sum.amount || 0)
    }

    // Summary
    const currentAssets = fundBalances.reduce((sum, f) => sum + f.balance, 0) + (bankAccounts.reduce((sum, b) => sum + b.balance, 0))
    const totalAssets = currentAssets + (fixedAssets._sum.currentValue || 0)

    // Verify: Assets = Liabilities + Equity
    const totalLiabilities = liabilities.total
    const totalEquity = equity.total
    const balanceCheck = Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01

    return NextResponse.json({
      success: true,
      asOfDate: asOfDate.toISOString(),
      balanceSheet: {
        assets: {
          current: {
            cashAndBank: fundBalances.reduce((sum, f) => sum + f.balance, 0),
            bankAccounts: bankAccounts.map(b => ({ name: b.name, balance: b.balance })),
            total: currentAssets
          },
          fixed: {
            equipment: fixedAssets._sum.currentValue || 0,
            total: fixedAssets._sum.currentValue || 0
          },
          total: totalAssets
        },
        liabilities: {
          accountsPayable: liabilities.accountsPayable,
          accruedExpenses: liabilities.accruedExpenses,
          total: totalLiabilities
        },
        equity: {
          retainedEarnings: equity.retainedEarnings,
          totalContributions: equity.totalContributions,
          total: equity.total
        }
      },
      verification: {
        totalAssets,
        totalLiabilities,
        totalEquity,
        isBalanced: balanceCheck
      },
      fundBreakdown: fundBalances
    })
  } catch (error) {
    console.error('Get balance sheet error:', error)
    return NextResponse.json({ error: 'Failed to generate balance sheet' }, { status: 500 })
  }
}