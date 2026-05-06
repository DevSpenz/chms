import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString())
    const fundId = searchParams.get('fundId')

    // Get all active budgets for the year
    const where: Record<string, unknown> = { year, isActive: true }
    if (fundId && fundId !== 'all') where.fundId = fundId

    const budgets = await db.budget.findMany({
      where,
      include: {
        fund: true,
        category: true
      }
    })

    // Get actual transactions for the year
    const yearStart = new Date(`${year}-01-01`)
    const yearEnd = new Date(`${year}-12-31`)

    const budgetsWithVariance = await Promise.all(
      budgets.map(async (budget) => {
        const actuals = await db.transaction.aggregate({
          where: {
            type: 'EXPENSE',
            fundId: budget.fundId,
            categoryId: budget.categoryId,
            date: { gte: yearStart, lte: yearEnd },
            status: 'POSTED'
          },
          _sum: { amount: true }
        })

        const actual = actuals._sum.amount || 0
        const budgeted = budget.amount
        const variance = budgeted - actual
        const percentUsed = budgeted > 0 ? (actual / budgeted) * 100 : 0

        return {
          id: budget.id,
          fundId: budget.fundId,
          fundName: budget.fund?.name || 'General',
          categoryName: budget.category?.name || 'Uncategorized',
          budgeted,
          actual,
          variance,
          percentUsed,
          status: percentUsed > 100 ? 'OVER_BUDGET' : percentUsed > 80 ? 'WARNING' : 'ON_TRACK'
        }
      })
    )

    // Summary
    const totalBudgeted = budgetsWithVariance.reduce((sum, b) => sum + b.budgeted, 0)
    const totalActual = budgetsWithVariance.reduce((sum, b) => sum + b.actual, 0)
    const totalVariance = totalBudgeted - totalActual
    const overallPercent = totalBudgeted > 0 ? (totalActual / totalBudgeted) * 100 : 0

    // Group by fund
    const byFund = budgetsWithVariance.reduce((acc, b) => {
      if (!acc[b.fundId]) {
        acc[b.fundId] = { fundName: b.fundName, budgeted: 0, actual: 0 }
      }
      acc[b.fundId].budgeted += b.budgeted
      acc[b.fundId].actual += b.actual
      return acc
    }, {} as Record<string, { fundName: string; budgeted: number; actual: number }>)

    return NextResponse.json({
      success: true,
      year,
      summary: {
        totalBudgeted,
        totalActual,
        totalVariance,
        overallPercent
      },
      byFund: Object.entries(byFund).map(([id, data]) => ({
        fundId: id,
        fundName: data.fundName,
        budgeted: data.budgeted,
        actual: data.actual,
        variance: data.budgeted - data.actual,
        percentUsed: data.budgeted > 0 ? (data.actual / data.budgeted) * 100 : 0
      })),
      lineItems: budgetsWithVariance.sort((a, b) => b.percentUsed - a.percentUsed)
    })
  } catch (error) {
    console.error('Get budget variance error:', error)
    return NextResponse.json({ error: 'Failed to generate budget variance report' }, { status: 500 })
  }
}