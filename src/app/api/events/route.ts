import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/events - List all events
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const upcoming = searchParams.get('upcoming')

    const where: Record<string, unknown> = {}
    
    if (upcoming === 'true') {
      where.startDate = { gte: new Date() }
      where.status = 'SCHEDULED'
    }

    const events = await db.event.findMany({
      where,
      include: {
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { startDate: 'asc' },
    })

    return NextResponse.json({ success: true, events })
  } catch (error) {
    console.error('Get events error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    )
  }
}

// POST /api/events - Create a new event
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { title, description, location, startDate, endDate, isAllDay, createdById } = data

    if (!title || !startDate) {
      return NextResponse.json(
        { error: 'Title and start date are required' },
        { status: 400 }
      )
    }

    const event = await db.event.create({
      data: {
        title,
        description,
        location,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : undefined,
        isAllDay: isAllDay || false,
        status: 'SCHEDULED',
        createdById,
      },
    })

    return NextResponse.json({ success: true, event })
  } catch (error) {
    console.error('Create event error:', error)
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    )
  }
}
