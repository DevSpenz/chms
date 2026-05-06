import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/visitors/[id]/convert - Convert visitor to member
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()
    const { cellGroupId } = data

    // Get visitor
    const visitor = await db.visitor.findUnique({
      where: { id },
    })

    if (!visitor) {
      return NextResponse.json(
        { error: 'Visitor not found' },
        { status: 404 }
      )
    }

    // Create member
    const member = await db.member.create({
      data: {
        name: visitor.name,
        phone: visitor.phone,
        email: visitor.email,
        address: visitor.address,
        joinDate: new Date(),
        membershipStatus: 'ACTIVE',
        cellGroupId: cellGroupId,
        notes: `Converted from visitor. Original notes: ${visitor.notes || 'None'}`,
      },
    })

    // Update visitor
    await db.visitor.update({
      where: { id },
      data: {
        status: 'CONVERTED',
        conversionDate: new Date(),
        memberId: member.id,
      },
    })

    // Complete any pending follow-ups
    await db.followUp.updateMany({
      where: {
        visitorId: id,
        status: { in: ['PENDING', 'IN_PROGRESS', 'OVERDUE'] },
      },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        notes: 'Completed - visitor converted to member',
      },
    })

    return NextResponse.json({ 
      success: true, 
      member,
      message: 'Visitor successfully converted to member',
    })
  } catch (error) {
    console.error('Convert visitor error:', error)
    return NextResponse.json(
      { error: 'Failed to convert visitor' },
      { status: 500 }
    )
  }
}
