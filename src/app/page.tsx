'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Users, 
  UserCheck, 
  Calendar, 
  DollarSign,
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowRight,
  UserPlus,
  Church,
} from 'lucide-react'
import { formatDate, getVisitorStatusLabel } from '@/lib/helpers'
import { useCurrency } from '@/hooks'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface DashboardStats {
  totalMembers: number
  totalVisitors: number
  newVisitorsThisMonth: number
  pendingFollowUps: number
  totalCellGroups: number
  todayAttendance: number
  overdueFollowUps: number
  monthlyIncome: number
  monthlyExpenses: number
  conversionRate: number
}

interface VisitorPipeline {
  status: string
  count: number
}

interface UpcomingEvent {
  id: string
  title: string
  startDate: string
  location: string | null
}

export default function DashboardPage() {
  const { formatCurrency } = useCurrency()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [pipeline, setPipeline] = useState<VisitorPipeline[]>([])
  const [events, setEvents] = useState<UpcomingEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch('/api/dashboard/stats')
        const data = await response.json()
        if (data.success) {
          setStats(data.stats)
          setPipeline(data.visitorPipeline)
          setEvents(data.upcomingEvents)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    )
  }

  const pipelineOrder = ['NEW_VISITOR', 'SECOND_VISIT', 'THIRD_VISIT', 'CONVERTED', 'INACTIVE']
  const sortedPipeline = pipelineOrder.map(status => {
    const item = pipeline.find(p => p.status === status)
    return { status, count: item?.count || 0 }
  })

  return (
    <AppLayout>
      <PageHeader 
        title="Dashboard" 
        description="Welcome to your Church Management System"
      >
        <Link href="/visitors">
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Visitor
          </Button>
        </Link>
      </PageHeader>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <DataCard
          title="Total Members"
          value={stats?.totalMembers || 0}
          description="Active members"
          icon={UserCheck}
        />
        <DataCard
          title="New Visitors"
          value={stats?.newVisitorsThisMonth || 0}
          description="This month"
          icon={Users}
          trend={stats?.totalVisitors ? {
            value: Math.round((stats.newVisitorsThisMonth / stats.totalVisitors) * 100),
            label: 'of total',
            isPositive: true,
          } : undefined}
        />
        <DataCard
          title="Pending Follow-ups"
          value={stats?.pendingFollowUps || 0}
          description={`${stats?.overdueFollowUps || 0} overdue`}
          icon={AlertCircle}
        />
        <DataCard
          title="Cell Groups"
          value={stats?.totalCellGroups || 0}
          description="Active groups"
          icon={Church}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Visitor Pipeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Visitor Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {sortedPipeline.map((item, index) => {
                const total = pipeline.reduce((sum, p) => sum + p.count, 0) || 1
                const percentage = Math.round((item.count / total) * 100)
                const colors = [
                  'bg-blue-500',
                  'bg-yellow-500',
                  'bg-purple-500',
                  'bg-green-500',
                  'bg-gray-400',
                ]
                return (
                  <div key={item.status} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{getVisitorStatusLabel(item.status)}</span>
                      <span className="text-muted-foreground">
                        {item.count} ({percentage}%)
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2"
                    />
                  </div>
                )
              })}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Conversion Rate</span>
                <span className="text-lg font-bold text-green-600">{stats?.conversionRate || 0}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            {events.length > 0 ? (
              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Calendar className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(event.startDate, 'EEE, MMM d')}
                      </p>
                      {event.location && (
                        <p className="text-xs text-muted-foreground">{event.location}</p>
                      )}
                    </div>
                  </div>
                ))}
                <Link href="/events">
                  <Button variant="ghost" size="sm" className="w-full">
                    View All Events
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No upcoming events
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Financial Summary */}
      <div className="grid gap-4 md:grid-cols-2 mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <DollarSign className="h-5 w-5" />
              Monthly Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {formatCurrency(stats?.monthlyIncome || 0)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {formatDate(new Date(), 'MMMM yyyy')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <DollarSign className="h-5 w-5" />
              Monthly Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {formatCurrency(stats?.monthlyExpenses || 0)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Net: {formatCurrency((stats?.monthlyIncome || 0) - (stats?.monthlyExpenses || 0))}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <Link href="/visitors">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <UserPlus className="h-5 w-5" />
                <span>Add Visitor</span>
              </Button>
            </Link>
            <Link href="/members">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <UserCheck className="h-5 w-5" />
                <span>New Member</span>
              </Button>
            </Link>
            <Link href="/finance">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <DollarSign className="h-5 w-5" />
                <span>Record Transaction</span>
              </Button>
            </Link>
            <Link href="/events">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <Calendar className="h-5 w-5" />
                <span>Schedule Event</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  )
}
