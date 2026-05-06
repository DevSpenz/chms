import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/attendance/summary - Get attendance statistics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const cellGroupId = searchParams.get('cellGroupId')

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    // Base filter for cell group if specified
    const memberFilter = cellGroupId ? { cellGroupId } : {}

    // Get total members count
    const totalMembers = await db.member.count({
      where: { membershipStatus: 'ACTIVE', ...memberFilter },
    })

    // Today's attendance
    const todayEnd = new Date(today)
    todayEnd.setHours(23, 59, 59, 999)

    const todayAttendance = await db.attendance.count({
      where: {
        date: { gte: today, lte: todayEnd },
        member: memberFilter,
      },
    })

    // This week's attendance (unique members)
    const weekAttendance = await db.attendance.groupBy({
      by: ['memberId'],
      where: {
        date: { gte: startOfWeek },
        member: memberFilter,
      },
      _count: true,
    })

    // This month's attendance count
    const monthAttendanceCount = await db.attendance.count({
      where: {
        date: { gte: startOfMonth },
        member: memberFilter,
      },
    })

    // Attendance by type for current month
    const attendanceByType = await db.attendance.groupBy({
      by: ['type'],
      where: {
        date: { gte: startOfMonth },
        member: memberFilter,
      },
      _count: true,
    })

    // Last 4 weeks trend
    const weeksData = []
    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(startOfWeek)
      weekStart.setDate(weekStart.getDate() - i * 7)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekEnd.getDate() + 6)

      const count = await db.attendance.count({
        where: {
          date: { gte: weekStart, lte: weekEnd },
          type: 'SUNDAY_SERVICE',
          member: memberFilter,
        },
      })

      weeksData.push({
        week: `Week ${4 - i}`,
        date: weekStart.toISOString().split('T')[0],
        count,
      })
    }

    // Attendance by cell group (if not filtered by cell group)
    let attendanceByCellGroup = []
    if (!cellGroupId) {
      attendanceByCellGroup = await db.attendance.groupBy({
        by: ['memberId'],
        where: {
          date: { gte: startOfMonth },
        },
        _count: true,
      })

      // Get cell group info for each member
      const memberIds = attendanceByCellGroup.map(a => a.memberId)
      const members = await db.member.findMany({
        where: { id: { in: memberIds } },
        select: { id: true, cellGroupId: true, cellGroup: { select: { id: true, name: true } } },
      })

      // Aggregate by cell group
      const cellGroupStats: Record<string, { name: string; count: number }> = {}
      for (const record of attendanceByCellGroup) {
        const member = members.find(m => m.id === record.memberId)
        if (member?.cellGroup) {
          const cgId = member.cellGroup.id
          if (!cellGroupStats[cgId]) {
            cellGroupStats[cgId] = { name: member.cellGroup.name, count: 0 }
          }
          cellGroupStats[cgId].count += record._count
        }
      }

      attendanceByCellGroup = Object.values(cellGroupStats)
    }

    // Recent attendance records
    const recentAttendance = await db.attendance.findMany({
      where: { member: memberFilter },
      include: {
        member: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
      take: 10,
    })

    return NextResponse.json({
      success: true,
      summary: {
        totalMembers,
        todayAttendance,
        weekAttendance: weekAttendance.length,
        monthAttendanceCount,
        attendanceByType: attendanceByType.map(a => ({
          type: a.type,
          count: a._count,
        })),
        weeklyTrend: weeksData.reverse(),
        attendanceByCellGroup,
        recentAttendance,
      },
    })
  } catch (error) {
    console.error('Get attendance summary error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attendance summary' },
      { status: 500 }
    )
  }
}
