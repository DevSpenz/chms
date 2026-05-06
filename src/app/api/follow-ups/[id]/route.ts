import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface Params {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params

    const followUp = await db.followUp.findUnique({
      where: { id },
      include: {
        visitor: {
          select: { id: true, name: true, phone: true, status: true },
        },
        assignedTo: { select: { id: true, name: true } },
        assignedBy: { select: { id: true, name: true } },
      },
    })

    if (!followUp) {
      return NextResponse.json(
        { error: 'Follow-up not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, followUp })
  } catch (error) {
    console.error('Get follow-up error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch follow-up' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const data = await request.json()

    const { status, notes, completedAt } = data

    const updateData: Record<string, unknown> = {}
    if (status !== undefined) updateData.status = status
    if (notes !== undefined) updateData.notes = notes
    if (completedAt !== undefined) {
      updateData.completedAt = completedAt ? new Date(completedAt) : null
    } else if (status === 'COMPLETED') {
      updateData.completedAt = new Date()
    }

    const followUp = await db.followUp.update({
      where: { id },
      data: updateData,
      include: {
        visitor: {
          select: { id: true, name: true },
        },
        assignedTo: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json({ success: true, followUp })
  } catch (error) {
    console.error('Update follow-up error:', error)
    return NextResponse.json(
      { error: 'Failed to update follow-up' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params

    await db.followUp.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete follow-up error:', error)
    return NextResponse.json(
      { error: 'Failed to delete follow-up' },
      { status: 500 }
    )
  }
}