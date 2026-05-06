import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/categories - List all categories
export async function GET() {
  try {
    const categories = await db.transactionCategory.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { transactions: true } },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ success: true, categories })
  } catch (error) {
    console.error('Get categories error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}

// POST /api/finance/categories - Create a new category
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, type, description } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const category = await db.transactionCategory.create({
      data: {
        name,
        type: type || 'INCOME',
        description,
        isActive: true,
      },
    })

    return NextResponse.json({ success: true, category })
  } catch (error) {
    console.error('Create category error:', error)
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    )
  }
}
