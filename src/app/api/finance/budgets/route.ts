import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/budgets - List all budgets
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get('year')
    const fundId = searchParams.get('fundId')

    const where: Record<string, unknown> = {}
    if (year) where.year = parseInt(year)
    if (fundId && fundId !== 'all') where.fundId = fundId

    const budgets = await db.budget.findMany({
      where,
      include: {
        fund: true,
        category: true,
      },
      orderBy: [{ year: 'desc' }, { fund: { name: 'asc' } }],
    })

    // Get actual spending for each budget
    const currentYear = year ? parseInt(year) : new Date().getFullYear()
    const currentYearStart = new Date(`${currentYear}-01-01`)
    const currentYearEnd = new Date(`${currentYear}-12-31`)

    const budgetsWithActuals = await Promise.all(
      budgets.map(async (budget) => {
        const actuals = await db.transaction.aggregate({
          where: {
            fundId: budget.fundId,
            categoryId: budget.categoryId,
            date: { gte: currentYearStart, lte: currentYearEnd },
            type: 'EXPENSE',
          },
          _sum: { amount: true },
        })

        const actual = actuals._sum.amount || 0
        const variance = budget.amount - actual

        return {
          ...budget,
          actual,
          variance,
          percentUsed: budget.amount > 0 ? (actual / budget.amount) * 100 : 0,
        }
      })
    )

    return NextResponse.json({ success: true, budgets: budgetsWithActuals })
  } catch (error) {
    console.error('Get budgets error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    )
  }
}

// POST /api/finance/budgets - Create a budget
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { year, fundId, categoryId, amount, period } = data

    if (!year || !fundId || !amount) {
      return NextResponse.json(
        { error: 'Year, fund, and amount are required' },
        { status: 400 }
      )
    }

    // Check if budget already exists
    const existing = await db.budget.findFirst({
      where: {
        year: parseInt(year),
        fundId,
        categoryId: categoryId || null,
      },
    })

    if (existing) {
      const budget = await db.budget.update({
        where: { id: existing.id },
        data: { amount: parseFloat(amount), period },
      })
      return NextResponse.json({ success: true, budget })
    }

    const budget = await db.budget.create({
      data: {
        year: parseInt(year),
        fundId,
        categoryId: categoryId || null,
        amount: parseFloat(amount),
        period: period || 'ANNUAL',
      },
      include: {
        fund: true,
        category: true,
      },
    })

    return NextResponse.json({ success: true, budget })
  } catch (error) {
    console.error('Create budget error:', error)
    return NextResponse.json(
      { error: 'Failed to create budget' },
      { status: 500 }
    )
  }
}

// PUT /api/finance/budgets - Update budget
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { id, amount, isActive } = data

    if (!id) {
      return NextResponse.json(
        { error: 'Budget ID is required' },
        { status: 400 }
      )
    }

    const budget = await db.budget.update({
      where: { id },
      data: {
        amount: amount ? parseFloat(amount) : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
      include: {
        fund: true,
        category: true,
      },
    })

    return NextResponse.json({ success: true, budget })
  } catch (error) {
    console.error('Update budget error:', error)
    return NextResponse.json(
      { error: 'Failed to update budget' },
      { status: 500 }
    )
  }
}