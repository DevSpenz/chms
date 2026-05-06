import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/members/[id] - Get member details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const member = await db.member.findUnique({
      where: { id },
      include: {
        cellGroup: {
          include: {
            leader: { select: { id: true, name: true } },
          },
        },
        attendance: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        transactions: {
          orderBy: { date: 'desc' },
          take: 10,
          include: {
            category: { select: { id: true, name: true } },
          },
        },
        visitor: {
          include: {
            visits: true,
          },
        },
        _count: {
          select: { attendance: true, transactions: true },
        },
      },
    })

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, member })
  } catch (error) {
    console.error('Get member error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch member' },
      { status: 500 }
    )
  }
}

// PUT /api/members/[id] - Update member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()

    const member = await db.member.update({
      where: { id },
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        address: data.address,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        gender: data.gender,
        maritalStatus: data.maritalStatus,
        occupation: data.occupation,
        baptismDate: data.baptismDate ? new Date(data.baptismDate) : undefined,
        cellGroupId: data.cellGroupId,
        membershipStatus: data.membershipStatus,
        emergencyContact: data.emergencyContact,
        emergencyPhone: data.emergencyPhone,
        notes: data.notes,
      },
    })

    return NextResponse.json({ success: true, member })
  } catch (error) {
    console.error('Update member error:', error)
    return NextResponse.json(
      { error: 'Failed to update member' },
      { status: 500 }
    )
  }
}

// DELETE /api/members/[id] - Delete member
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await db.member.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'Member deleted' })
  } catch (error) {
    console.error('Delete member error:', error)
    return NextResponse.json(
      { error: 'Failed to delete member' },
      { status: 500 }
    )
  }
}
