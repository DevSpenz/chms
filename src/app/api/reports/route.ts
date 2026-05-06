import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const reportType = searchParams.get('type') || 'summary'
    const period = searchParams.get('period') // YYYY-MM or YYYY-Q1
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    let dateRange = {}
    if (startDate && endDate) {
      dateRange = {
        date: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      }
    } else if (period) {
      const [year, month] = period.split('-')
      if (month) {
        const start = new Date(`${year}-${month}-01`)
        const end = new Date(`${year}-${month}-31`)
        dateRange = { date: { gte: start, lte: end } }
      }
    }

    // Get summary stats
    const [income, expenses, byCategory, fundBalances, budgetActuals] = await Promise.all([
      db.transaction.aggregate({
        where: { ...dateRange, type: 'INCOME' },
        _sum: { amount: true },
        _count: true,
      }),
      db.transaction.aggregate({
        where: { ...dateRange, type: 'EXPENSE' },
        _sum: { amount: true },
        _count: true,
      }),
      db.transaction.groupBy({
        by: ['categoryId', 'type'],
        where: dateRange,
        _sum: { amount: true },
        _count: true,
      }),
      db.fund.findMany({ select: { id: true, name: true, type: true } }),
      db.budget.findMany({ where: { isActive: true }, include: { fund: true } })
    ])

    // Calculate fund balances from transactions
    const fundData = await Promise.all(
      fundBalances.map(async (fund) => {
        const [inc, exp] = await Promise.all([
          db.transaction.aggregate({
            where: { ...dateRange, fundId: fund.id, type: 'INCOME' },
            _sum: { amount: true }
          }),
          db.transaction.aggregate({
            where: { ...dateRange, fundId: fund.id, type: 'EXPENSE' },
            _sum: { amount: true }
          })
        ])
        return {
          id: fund.id,
          name: fund.name,
          type: fund.type,
          totalIncome: inc._sum.amount || 0,
          totalExpense: exp._sum.amount || 0,
          balance: (inc._sum.amount || 0) - (exp._sum.amount || 0)
        }
      })
    )

    // Get category names
    const categoryIds = byCategory.filter(c => c.categoryId).map(c => c.categoryId)
    const categories = await db.transactionCategory.findMany({
      where: { id: { in: categoryIds as string[] } },
      select: { id: true, name: true }
    })
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name]))

    const totalIncome = income._sum.amount || 0
    const totalExpenses = expenses._sum.amount || 0
    const netIncome = totalIncome - totalExpenses

    // Budget variance
    const currentYear = new Date().getFullYear()
    const budgetsWithVariance = await Promise.all(
      budgetActuals.filter(b => b.year === currentYear).map(async (budget) => {
        const actuals = await db.transaction.aggregate({
          where: {
            ...dateRange,
            fundId: budget.fundId,
            categoryId: budget.categoryId,
            type: 'EXPENSE'
          },
          _sum: { amount: true }
        })
        const actual = actuals._sum.amount || 0
        return {
          fundId: budget.fundId,
          fundName: budget.fund?.name || 'General',
          budgeted: budget.amount,
          actual,
          variance: budget.amount - actual,
          percentUsed: budget.amount > 0 ? (actual / budget.amount) * 100 : 0
        }
      })
    )

    // Cash flow (simple)
    const transactions = await db.transaction.findMany({
      where: { ...dateRange },
      select: { date: true, type: true, amount: true },
      orderBy: { date: 'asc' }
    })

    let runningBalance = 0
    const cashFlow = transactions.map(t => {
      if (t.type === 'INCOME') runningBalance += t.amount
      else runningBalance -= t.amount
      return { date: t.date, type: t.type, amount: t.amount, balance: runningBalance }
    })

    return NextResponse.json({
      success: true,
      summary: {
        totalIncome,
        totalExpenses,
        netIncome,
        transactionCount: (income._count || 0) + (expenses._count || 0),
      },
      byCategory: byCategory.map(c => ({
        categoryId: c.categoryId,
        categoryName: categoryMap[c.categoryId as string] || 'Uncategorized',
        type: c.type,
        amount: c._sum.amount || 0,
        count: c._count
      })),
      fundBalances: fundData,
      budgetVariance: budgetsWithVariance,
      cashFlow: cashFlow.slice(-30), // Last 30 transactions
    })
  } catch (error) {
    console.error('Get reports error:', error)
    return NextResponse.json({ error: 'Failed to generate reports' }, { status: 500 })
  }
}