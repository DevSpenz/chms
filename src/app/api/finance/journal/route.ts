import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/finance/journal - List journal entries
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const fundId = searchParams.get('fundId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    if (status && status !== 'all') where.status = status
    if (fundId && fundId !== 'all') where.fundId = fundId

    const [entries, total] = await Promise.all([
      db.journalEntry.findMany({
        where,
        include: {
          fund: true,
          postedBy: { select: { id: true, name: true } },
          lines: true,
        },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.journalEntry.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      entries,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Get journal entries error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch journal entries' },
      { status: 500 }
    )
  }
}

// POST /api/finance/journal - Create journal entry
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { date, description, fundId, status, lines, postedById } = data

    if (!description || !lines || lines.length === 0) {
      return NextResponse.json(
        { error: 'Description and lines are required' },
        { status: 400 }
      )
    }

    // Validate debits = credits
    const totalDebit = lines
      .filter((l: { accountType: string }) => l.accountType === 'DEBIT')
      .reduce((sum: number, l: { amount: number }) => sum + l.amount, 0)
    const totalCredit = lines
      .filter((l: { accountType: string }) => l.accountType === 'CREDIT')
      .reduce((sum: number, l: { amount: number }) => sum + l.amount, 0)

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return NextResponse.json(
        { error: 'Debits must equal credits' },
        { status: 400 }
      )
    }

    const entry = await db.journalEntry.create({
      data: {
        date: date ? new Date(date) : new Date(),
        description,
        fundId: fundId || null,
        status: status || 'DRAFT',
        postedById: postedById || null,
        lines: {
          create: lines.map((line: { accountType: string; accountName: string; description?: string; amount: number }) => ({
            accountType: line.accountType,
            accountName: line.accountName,
            description: line.description,
            amount: Number(line.amount),
          })),
        },
      },
      include: {
        fund: true,
        lines: true,
      },
    })

    return NextResponse.json({ success: true, entry })
  } catch (error) {
    console.error('Create journal entry error:', error)
    return NextResponse.json(
      { error: 'Failed to create journal entry' },
      { status: 500 }
    )
  }
}

// PATCH /api/finance/journal - Post/void journal entry
export async function PATCH(request: NextRequest) {
  try {
    const data = await request.json()
    const { id, status, postedById } = data

    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID and status are required' },
        { status: 400 }
      )
    }

    const entry = await db.journalEntry.update({
      where: { id },
      data: {
        status,
        postedById: status === 'POSTED' ? postedById : null,
      },
      include: {
        fund: true,
        lines: true,
      },
    })

    return NextResponse.json({ success: true, entry })
  } catch (error) {
    console.error('Update journal entry error:', error)
    return NextResponse.json(
      { error: 'Failed to update journal entry' },
      { status: 500 }
    )
  }
}