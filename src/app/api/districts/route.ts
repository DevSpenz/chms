import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/districts - List all districts
export async function GET() {
  try {
    const districts = await db.district.findMany({
      include: {
        leader: {
          select: { id: true, name: true },
        },
        _count: {
          select: { cellGroups: true },
        },
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ success: true, districts })
  } catch (error) {
    console.error('Get districts error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch districts' },
      { status: 500 }
    )
  }
}

// POST /api/districts - Create a new district
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, description, leaderId } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const district = await db.district.create({
      data: {
        name,
        description,
        leaderId: leaderId || null,
      },
      include: {
        leader: { select: { id: true, name: true } },
        _count: { select: { cellGroups: true } },
      },
    })

    return NextResponse.json({ success: true, district })
  } catch (error) {
    console.error('Create district error:', error)
    return NextResponse.json(
      { error: 'Failed to create district' },
      { status: 500 }
    )
  }
}
