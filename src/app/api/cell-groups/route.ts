import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/cell-groups - List all cell groups
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
        { location: { contains: search, mode: 'insensitive' as const } },
      ]
    } : {}

    const cellGroups = await db.cellGroup.findMany({
      where,
      include: {
        leader: {
          select: { id: true, name: true },
        },
        district: {
          select: { id: true, name: true },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ success: true, cellGroups })
  } catch (error) {
    console.error('Get cell groups error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cell groups' },
      { status: 500 }
    )
  }
}

// POST /api/cell-groups - Create a new cell group
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, description, location, meetingDay, meetingTime, leaderId, districtId } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const cellGroup = await db.cellGroup.create({
      data: {
        name,
        description,
        location,
        meetingDay,
        meetingTime,
        leaderId: leaderId || null,
        districtId: districtId || null,
        isActive: true,
      },
      include: {
        leader: { select: { id: true, name: true } },
        district: { select: { id: true, name: true } },
        _count: { select: { members: true } },
      },
    })

    return NextResponse.json({ success: true, cellGroup })
  } catch (error) {
    console.error('Create cell group error:', error)
    return NextResponse.json(
      { error: 'Failed to create cell group' },
      { status: 500 }
    )
  }
}

// PUT /api/cell-groups - Update a cell group
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { id, name, description, location, meetingDay, meetingTime, leaderId, districtId, isActive } = data

    if (!id) {
      return NextResponse.json(
        { error: 'Cell group ID is required' },
        { status: 400 }
      )
    }

    const cellGroup = await db.cellGroup.update({
      where: { id },
      data: {
        name,
        description,
        location,
        meetingDay,
        meetingTime,
        leaderId: leaderId || null,
        districtId: districtId || null,
        isActive,
      },
      include: {
        leader: { select: { id: true, name: true } },
        district: { select: { id: true, name: true } },
        _count: { select: { members: true } },
      },
    })

    return NextResponse.json({ success: true, cellGroup })
  } catch (error) {
    console.error('Update cell group error:', error)
    return NextResponse.json(
      { error: 'Failed to update cell group' },
      { status: 500 }
    )
  }
}
