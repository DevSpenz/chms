import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/attendance - List attendance records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const cellGroupId = searchParams.get('cellGroupId')
    const date = searchParams.get('date')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const memberId = searchParams.get('memberId')

    const where: Record<string, unknown> = {}

    if (type) {
      where.type = type
    }

    if (cellGroupId) {
      where.member = { cellGroupId }
    }

    if (memberId) {
      where.memberId = memberId
    }

    if (date) {
      const start = new Date(date)
      start.setHours(0, 0, 0, 0)
      const end = new Date(date)
      end.setHours(23, 59, 59, 999)
      where.date = { gte: start, lte: end }
    } else if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const attendance = await db.attendance.findMany({
      where,
      include: {
        member: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            cellGroup: { select: { id: true, name: true } },
          },
        },
        recordedBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { date: 'desc' },
      take: 100,
    })

    return NextResponse.json({ success: true, attendance })
  } catch (error) {
    console.error('Get attendance error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attendance' },
      { status: 500 }
    )
  }
}

// POST /api/attendance - Record attendance
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { memberIds, type, date, notes, recordedById, cellGroupId } = data

    if (!memberIds || !Array.isArray(memberIds) || memberIds.length === 0) {
      return NextResponse.json(
        { error: 'Member IDs are required' },
        { status: 400 }
      )
    }

    if (!type || !date) {
      return NextResponse.json(
        { error: 'Type and date are required' },
        { status: 400 }
      )
    }

    const attendanceDate = new Date(date)
    
    // Create attendance records for all members
    const attendanceRecords = await Promise.all(
      memberIds.map((memberId: string) =>
        db.attendance.create({
          data: {
            memberId,
            type,
            date: attendanceDate,
            notes,
            recordedById,
          },
          include: {
            member: {
              select: { id: true, name: true },
            },
          },
        })
      )
    )

    return NextResponse.json({ 
      success: true, 
      count: attendanceRecords.length,
      attendance: attendanceRecords,
    })
  } catch (error) {
    console.error('Create attendance error:', error)
    return NextResponse.json(
      { error: 'Failed to record attendance' },
      { status: 500 }
    )
  }
}

// DELETE /api/attendance - Delete attendance record
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Attendance ID is required' },
        { status: 400 }
      )
    }

    await db.attendance.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete attendance error:', error)
    return NextResponse.json(
      { error: 'Failed to delete attendance' },
      { status: 500 }
    )
  }
}
