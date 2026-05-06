import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/cell-groups/[id] - Get a single cell group
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const cellGroup = await db.cellGroup.findUnique({
      where: { id },
      include: {
        leader: {
          select: { id: true, name: true, email: true, phone: true },
        },
        district: {
          select: { id: true, name: true },
        },
        members: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            membershipStatus: true,
            joinDate: true,
          },
          orderBy: { name: 'asc' },
        },
        _count: {
          select: { members: true },
        },
      },
    })

    if (!cellGroup) {
      return NextResponse.json(
        { error: 'Cell group not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, cellGroup })
  } catch (error) {
    console.error('Get cell group error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cell group' },
      { status: 500 }
    )
  }
}

// DELETE /api/cell-groups/[id] - Delete a cell group
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // First, unassign all members from this cell group
    await db.member.updateMany({
      where: { cellGroupId: id },
      data: { cellGroupId: null },
    })

    // Then delete the cell group
    await db.cellGroup.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete cell group error:', error)
    return NextResponse.json(
      { error: 'Failed to delete cell group' },
      { status: 500 }
    )
  }
}
