import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/funds - List all funds
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get('includeInactive')

    const where: Record<string, unknown> = {}
    if (!includeInactive) {
      where.isActive = true
    }

    const funds = await db.fund.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { transactions: true } },
      },
    })

    // Get balances for each fund
    const fundsWithBalance = await Promise.all(
      funds.map(async (fund) => {
        const [income, expense] = await Promise.all([
          db.transaction.aggregate({
            where: { fundId: fund.id, type: 'INCOME' },
            _sum: { amount: true },
          }),
          db.transaction.aggregate({
            where: { fundId: fund.id, type: 'EXPENSE' },
            _sum: { amount: true },
          }),
        ])

        const totalIncome = income._sum.amount || 0
        const totalExpense = expense._sum.amount || 0
        const calculatedBalance = totalIncome - totalExpense

        return {
          ...fund,
          totalIncome,
          totalExpense,
          balance: calculatedBalance,
        }
      })
    )

    return NextResponse.json({ success: true, funds: fundsWithBalance })
  } catch (error) {
    console.error('Get funds error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch funds' },
      { status: 500 }
    )
  }
}

// POST /api/finance/funds - Create a new fund
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, type, description, goalAmount, isDefault } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    // If this is the default fund, unset any existing default
    if (isDefault) {
      await db.fund.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      })
    }

    const fund = await db.fund.create({
      data: {
        name,
        type: type || 'UNRESTRICTED',
        description,
        goalAmount: goalAmount ? parseFloat(goalAmount) : null,
        isDefault: isDefault || false,
      },
    })

    return NextResponse.json({ success: true, fund })
  } catch (error) {
    console.error('Create fund error:', error)
    return NextResponse.json(
      { error: 'Failed to create fund' },
      { status: 500 }
    )
  }
}