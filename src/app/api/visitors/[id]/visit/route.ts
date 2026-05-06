import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/visitors/[id]/visit - Record a new visit
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()
    const { serviceType, notes } = data

    // Get current visitor
    const visitor = await db.visitor.findUnique({
      where: { id },
      include: { visits: true },
    })

    if (!visitor) {
      return NextResponse.json(
        { error: 'Visitor not found' },
        { status: 404 }
      )
    }

    const visitNumber = visitor.visits.length + 1

    if (visitNumber > 3) {
      return NextResponse.json(
        { error: 'Maximum visits recorded. Consider converting to member.' },
        { status: 400 }
      )
    }

    // Create visit record
    const visit = await db.visit.create({
      data: {
        visitorId: id,
        visitNumber,
        date: new Date(),
        serviceType: serviceType || 'Sunday Service',
        notes,
      },
    })

    // Update visitor status
    let newStatus = visitor.status
    if (visitNumber === 2) {
      newStatus = 'SECOND_VISIT'
    } else if (visitNumber === 3) {
      newStatus = 'THIRD_VISIT'
    }

    await db.visitor.update({
      where: { id },
      data: { status: newStatus },
    })

    // Auto-create follow-up task
    // Second visit: follow-up within 48 hours
    // Third visit: schedule conversion discussion
    const followUpDueDate = new Date()
    if (visitNumber === 2) {
      followUpDueDate.setHours(followUpDueDate.getHours() + 48)
    } else {
      followUpDueDate.setHours(followUpDueDate.getHours() + 72)
    }

    await db.followUp.create({
      data: {
        visitorId: id,
        type: visitNumber === 3 ? 'visit' : 'phone',
        assignedToId: visitor.assignedLeaderId || (await db.user.findFirst({
          where: { role: { in: ['CELL_LEADER', 'ADMIN'] } },
          select: { id: true },
        }))?.id || '',
        dueDate: followUpDueDate,
        status: 'PENDING',
        notes: visitNumber === 3 
          ? 'Schedule conversion discussion with pastor'
          : `Follow-up after visit #${visitNumber}`,
      },
    })

    return NextResponse.json({ 
      success: true, 
      visit,
      newStatus,
    })
  } catch (error) {
    console.error('Record visit error:', error)
    return NextResponse.json(
      { error: 'Failed to record visit' },
      { status: 500 }
    )
  }
}
