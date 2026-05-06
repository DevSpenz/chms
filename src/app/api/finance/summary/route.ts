import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/summary - Get financial summary
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')

    const dateFilter: { gte?: Date; lte?: Date } = {}
    if (dateFrom) dateFilter.gte = new Date(dateFrom)
    if (dateTo) dateFilter.lte = new Date(dateTo)
    const where = Object.keys(dateFilter).length > 0 ? { date: dateFilter } : {}

    const [income, expenses, byCategory] = await Promise.all([
      db.transaction.aggregate({
        where: { ...where, type: 'INCOME' },
        _sum: { amount: true },
        _count: true,
      }),
      db.transaction.aggregate({
        where: { ...where, type: 'EXPENSE' },
        _sum: { amount: true },
        _count: true,
      }),
      db.transaction.groupBy({
        by: ['categoryId', 'type'],
        where,
        _sum: { amount: true },
        _count: true,
      }),
    ])

    const categoryIds = byCategory.map(b => b.categoryId).filter((id): id is string => id !== null)
    const categories = await db.transactionCategory.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    })

    const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name]))

    return NextResponse.json({
      success: true,
      summary: {
        totalIncome: income._sum.amount || 0,
        totalExpenses: expenses._sum.amount || 0,
        netIncome: (income._sum.amount || 0) - (expenses._sum.amount || 0),
        incomeCount: income._count,
        expenseCount: expenses._count,
        byCategory: byCategory.map(b => ({
          categoryId: b.categoryId,
          categoryName: categoryMap[b.categoryId as string] || 'Uncategorized',
          type: b.type,
          amount: b._sum.amount || 0,
          count: b._count,
        })),
      },
    })
  } catch (error) {
    console.error('Get finance summary error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch finance summary' },
      { status: 500 }
    )
  }
}
