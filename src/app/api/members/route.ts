import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/members - List all members
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const cellGroupId = searchParams.get('cellGroupId')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {}
    
    if (status && status !== 'all') {
      where.membershipStatus = status
    }

    if (cellGroupId && cellGroupId !== 'all') {
      where.cellGroupId = cellGroupId
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [members, total] = await Promise.all([
      db.member.findMany({
        where,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          membershipStatus: true,
          joinDate: true,
          cellGroupId: true,
          cellGroup: {
            select: { id: true, name: true },
          },
          _count: {
            select: { attendance: true, transactions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.member.count({ where }),
    ])

    return NextResponse.json({ 
      success: true, 
      members,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get members error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch members' },
      { status: 500 }
    )
  }
}

// POST /api/members - Create a new member
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { 
      name, 
      phone, 
      email, 
      address, 
      dateOfBirth,
      gender,
      maritalStatus,
      occupation,
      baptismDate,
      cellGroupId,
      emergencyContact,
      emergencyPhone,
      notes,
    } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    const member = await db.member.create({
      data: {
        name,
        phone,
        email,
        address,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender,
        maritalStatus,
        occupation,
        baptismDate: baptismDate ? new Date(baptismDate) : undefined,
        cellGroupId,
        emergencyContact,
        emergencyPhone,
        notes,
        joinDate: new Date(),
        membershipStatus: 'ACTIVE',
      },
    })

    return NextResponse.json({ success: true, member })
  } catch (error) {
    console.error('Create member error:', error)
    return NextResponse.json(
      { error: 'Failed to create member' },
      { status: 500 }
    )
  }
}
