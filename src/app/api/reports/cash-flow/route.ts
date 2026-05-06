import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Default to current month if not specified
    const now = new Date()
    const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth(), 1)
    const end = endDate ? new Date(endDate) : new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // Get all transactions in period
    const transactions = await db.transaction.findMany({
      where: {
        date: { gte: start, lte: end },
        status: 'POSTED'
      },
      select: {
        id: true,
        date: true,
        type: true,
        amount: true,
        description: true,
        paymentMethod: true,
        fund: { select: { name: true } }
      },
      orderBy: { date: 'asc' }
    })

    // Calculate running balance
    let openingBalance = 0
    // Get all transactions before period for opening balance
    const beforePeriod = await db.transaction.aggregate({
      where: {
        date: { lt: start },
        status: 'POSTED'
      },
      _sum: { amount: true }
    })
    const beforeExpenses = await db.transaction.aggregate({
      where: {
        date: { lt: start },
        type: 'EXPENSE',
        status: 'POSTED'
      },
      _sum: { amount: true }
    })
    openingBalance = (beforePeriod._sum.amount || 0) - (beforeExpenses._sum.amount || 0)

    // Build cash flow
    let runningBalance = openingBalance
    const cashFlow = transactions.map(t => {
      const change = t.type === 'INCOME' ? t.amount : -t.amount
      runningBalance += change
      return {
        date: t.date,
        type: t.type,
        description: t.description || t.paymentMethod,
        fund: t.fund?.name,
        amount: t.amount,
        runningBalance
      }
    })

    // Summary by payment method
    const byMethod = transactions.reduce((acc, t) => {
      if (!acc[t.paymentMethod]) acc[t.paymentMethod] = { income: 0, expense: 0 }
      if (t.type === 'INCOME') acc[t.paymentMethod].income += t.amount
      else acc[t.paymentMethod].expense += t.amount
      return acc
    }, {} as Record<string, { income: number; expense: number }>)

    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0)
    const totalExpense = transactions.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0)
    const netCashFlow = totalIncome - totalExpense

    return NextResponse.json({
      success: true,
      period: { startDate: start.toISOString(), endDate: end.toISOString() },
      summary: {
        openingBalance,
        totalIncome,
        totalExpense,
        netCashFlow,
        closingBalance: runningBalance
      },
      transactions: cashFlow,
      byPaymentMethod: Object.entries(byMethod).map(([method, data]) => ({
        method,
        income: data.income,
        expense: data.expense,
        net: data.income - data.expense
      }))
    })
  } catch (error) {
    console.error('Get cash flow error:', error)
    return NextResponse.json({ error: 'Failed to generate cash flow report' }, { status: 500 })
  }
}