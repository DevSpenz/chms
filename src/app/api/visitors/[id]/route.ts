import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/visitors/[id] - Get visitor details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const visitor = await db.visitor.findUnique({
      where: { id },
      include: {
        assignedLeader: {
          select: { id: true, name: true, email: true, phone: true },
        },
        visits: {
          orderBy: { visitNumber: 'asc' },
        },
        followUps: {
          orderBy: { createdAt: 'desc' },
          include: {
            assignedTo: { select: { id: true, name: true } },
            assignedBy: { select: { id: true, name: true } },
          },
        },
        member: true,
      },
    })

    if (!visitor) {
      return NextResponse.json(
        { error: 'Visitor not found' },
        { status: 404 }
      )
    }

    const now = new Date()
    const overdueFollowUps = visitor.followUps.filter(
      (fu) => fu.status !== 'COMPLETED' && fu.status !== 'CANCELLED' && new Date(fu.dueDate) < now
    )

    if (overdueFollowUps.length > 0) {
      await db.followUp.updateMany({
        where: {
          id: { in: overdueFollowUps.map((fu) => fu.id) },
          status: { in: ['PENDING', 'IN_PROGRESS'] },
        },
        data: { status: 'OVERDUE' },
      })

      const visitorUpdated = await db.visitor.findUnique({
        where: { id },
        include: {
          assignedLeader: {
            select: { id: true, name: true, email: true, phone: true },
          },
          visits: {
            orderBy: { visitNumber: 'asc' },
          },
          followUps: {
            orderBy: { createdAt: 'desc' },
            include: {
              assignedTo: { select: { id: true, name: true } },
              assignedBy: { select: { id: true, name: true } },
            },
          },
          member: true,
        },
      })

      return NextResponse.json({ success: true, visitor: visitorUpdated })
    }

    return NextResponse.json({ success: true, visitor })
  } catch (error) {
    console.error('Get visitor error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch visitor' },
      { status: 500 }
    )
  }
}

// PUT /api/visitors/[id] - Update visitor
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()

    const visitor = await db.visitor.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        location: data.location,
        notes: data.notes,
        assignedLeaderId: data.assignedLeaderId,
      },
    })

    return NextResponse.json({ success: true, visitor })
  } catch (error) {
    console.error('Update visitor error:', error)
    return NextResponse.json(
      { error: 'Failed to update visitor' },
      { status: 500 }
    )
  }
}

// DELETE /api/visitors/[id] - Delete visitor
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await db.visitor.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'Visitor deleted' })
  } catch (error) {
    console.error('Delete visitor error:', error)
    return NextResponse.json(
      { error: 'Failed to delete visitor' },
      { status: 500 }
    )
  }
}
