import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/visitors - List all visitors
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    
    if (status && status !== 'all') {
      where.status = status
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [visitors, total] = await Promise.all([
      db.visitor.findMany({
        where,
        include: {
          assignedLeader: {
            select: { id: true, name: true, email: true },
          },
          visits: {
            orderBy: { date: 'desc' },
            take: 1,
          },
          followUps: {
            where: { status: { in: ['PENDING', 'IN_PROGRESS', 'OVERDUE'] } },
            orderBy: { dueDate: 'asc' },
            take: 1,
            include: {
              assignedTo: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.visitor.count({ where }),
    ])

    return NextResponse.json({ 
      success: true, 
      visitors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get visitors error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch visitors' },
      { status: 500 }
    )
  }
}

// POST /api/visitors - Create a new visitor
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, phone, email, address, location, notes, assignedLeaderId } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    // Create visitor
    const visitor = await db.visitor.create({
      data: {
        name,
        phone,
        email,
        address,
        location,
        notes,
        assignedLeaderId,
        status: 'NEW_VISITOR',
        firstVisitDate: new Date(),
      },
    })

    // Create first visit record
    await db.visit.create({
      data: {
        visitorId: visitor.id,
        visitNumber: 1,
        date: new Date(),
        serviceType: 'Sunday Service',
      },
    })

    // Auto-create follow-up task (within 24 hours)
    const followUpDueDate = new Date()
    followUpDueDate.setHours(followUpDueDate.getHours() + 24)

    await db.followUp.create({
      data: {
        visitorId: visitor.id,
        type: 'phone',
        assignedToId: assignedLeaderId || (await db.user.findFirst({
          where: { role: { in: ['CELL_LEADER', 'ADMIN'] } },
          select: { id: true },
        }))?.id || '',
        dueDate: followUpDueDate,
        status: 'PENDING',
        notes: 'Initial welcome call - within 24 hours',
      },
    })

    return NextResponse.json({ success: true, visitor })
  } catch (error) {
    console.error('Create visitor error:', error)
    return NextResponse.json(
      { error: 'Failed to create visitor' },
      { status: 500 }
    )
  }
}
