import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/users/[id] - Get user details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        avatar: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        // Relations
        cellGroupsLed: { select: { id: true, name: true } },
        districtGroups: { select: { id: true, name: true } },
        _count: {
          select: {
            visitorsAssigned: true,
            followUpsAssigned: true,
            transactions: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

// PUT /api/users/[id] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const data = await request.json()
    const { name, email, role, phone, isActive, password } = data

    const updateData: Record<string, unknown> = {
      name,
      email,
      role,
      phone,
      isActive,
    }

    // Only update password if provided
    if (password) {
      updateData.password = password
    }

    const user = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if user has any dependencies
    const user = await db.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            cellGroupsLed: true,
            districtGroups: true,
            visitorsAssigned: true,
            followUpsAssigned: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check for dependencies
    const hasDependencies = 
      user._count.cellGroupsLed > 0 ||
      user._count.districtGroups > 0 ||
      user._count.visitorsAssigned > 0 ||
      user._count.followUpsAssigned > 0

    if (hasDependencies) {
      return NextResponse.json(
        { error: 'Cannot delete user with assigned responsibilities. Please reassign first.' },
        { status: 400 }
      )
    }

    await db.user.delete({
      where: { id },
    })

    return NextResponse.json({ success: true, message: 'User deleted' })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}
