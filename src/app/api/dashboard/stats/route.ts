import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Get counts
    const [
      totalMembers,
      totalVisitors,
      newVisitorsThisMonth,
      pendingFollowUps,
      totalCellGroups,
      todayAttendance,
      overdueFollowUps,
    ] = await Promise.all([
      db.member.count({ where: { membershipStatus: 'ACTIVE' } }),
      db.visitor.count(),
      db.visitor.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      db.followUp.count({ where: { status: 'PENDING' } }),
      db.cellGroup.count({ where: { isActive: true } }),
      db.attendance.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      db.followUp.count({ where: { status: 'OVERDUE' } }),
    ])

    // Get recent activity
    const recentActivity = await db.activityLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    })

    // Get upcoming events
    const upcomingEvents = await db.event.findMany({
      where: {
        startDate: { gte: new Date() },
        status: 'SCHEDULED',
      },
      take: 5,
      orderBy: { startDate: 'asc' },
    })

    // Get visitor pipeline stats
    const visitorPipeline = await db.visitor.groupBy({
      by: ['status'],
      _count: true,
    })

    // Get financial summary for current month
    const currentMonth = new Date()
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
    
    const [income, expenses] = await Promise.all([
      db.transaction.aggregate({
        where: {
          type: 'INCOME',
          date: { gte: monthStart },
        },
        _sum: { amount: true },
      }),
      db.transaction.aggregate({
        where: {
          type: 'EXPENSE',
          date: { gte: monthStart },
        },
        _sum: { amount: true },
      }),
    ])

    return NextResponse.json({
      success: true,
      stats: {
        totalMembers,
        totalVisitors,
        newVisitorsThisMonth,
        pendingFollowUps,
        totalCellGroups,
        todayAttendance,
        overdueFollowUps,
        monthlyIncome: income._sum.amount || 0,
        monthlyExpenses: expenses._sum.amount || 0,
        conversionRate: totalVisitors > 0 
          ? Math.round((visitorPipeline.find(v => v.status === 'CONVERTED')?._count || 0) / totalVisitors * 100)
          : 0,
      },
      visitorPipeline: visitorPipeline.map(v => ({
        status: v.status,
        count: v._count,
      })),
      recentActivity,
      upcomingEvents,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}
