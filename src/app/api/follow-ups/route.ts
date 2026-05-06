import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/follow-ups - List all follow-ups
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const assignedToId = searchParams.get('assignedToId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const now = new Date()
    await db.followUp.updateMany({
      where: {
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { lt: now },
      },
      data: { status: 'OVERDUE' },
    })

    const where: Record<string, unknown> = {}
    
    if (status) where.status = status
    if (assignedToId) where.assignedToId = assignedToId

    const [followUps, total] = await Promise.all([
      db.followUp.findMany({
        where,
        include: {
          visitor: {
            select: { id: true, name: true, phone: true, status: true },
          },
          assignedTo: { select: { id: true, name: true } },
        },
        orderBy: { dueDate: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.followUp.count({ where }),
    ])

    return NextResponse.json({ 
      success: true, 
      followUps,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get follow-ups error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch follow-ups' },
      { status: 500 }
    )
  }
}

// POST /api/follow-ups - Create a new follow-up
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { visitorId, type, assignedToId, dueDate, notes, assignedById } = data

    if (!visitorId || !assignedToId || !dueDate) {
      return NextResponse.json(
        { error: 'Visitor, assignee, and due date are required' },
        { status: 400 }
      )
    }

    const followUp = await db.followUp.create({
      data: {
        visitorId,
        type: type || 'phone',
        assignedToId,
        dueDate: new Date(dueDate),
        notes,
        assignedById,
        status: 'PENDING',
      },
    })

    return NextResponse.json({ success: true, followUp })
  } catch (error) {
    console.error('Create follow-up error:', error)
    return NextResponse.json(
      { error: 'Failed to create follow-up' },
      { status: 500 }
    )
  }
}
