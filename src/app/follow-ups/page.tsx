'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, StatusBadge, SearchInput, EmptyState, DataCard } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Bell,
  Phone,
  Home,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  User,
  Filter,
} from 'lucide-react'
import { formatDate, formatRelativeTime, getFollowUpStatusLabel } from '@/lib/helpers'
import { useAuthStore } from '@/store'
import Link from 'next/link'

interface FollowUp {
  id: string
  type: string
  dueDate: string
  completedAt: string | null
  status: string
  notes: string | null
  visitor: { id: string; name: string; phone: string | null; status: string }
  assignedTo: { id: string; name: string }
}

interface Stats {
  total: number
  pending: number
  overdue: number
  completed: number
}

export default function FollowUpsPage() {
  const { user } = useAuthStore()
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, overdue: 0, completed: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })

  useEffect(() => {
    fetchFollowUps()
  }, [statusFilter, pagination.page, pagination.limit])

  const fetchFollowUps = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())
      
      const response = await fetch(`/api/follow-ups?${params.toString()}`)
      const data = await response.json()
      if (data.success) {
        setFollowUps(data.followUps)
        calculateStats(data.followUps)
        if (data.pagination) {
          setPagination(prev => ({ 
            ...prev, 
            total: data.pagination.total, 
            totalPages: data.pagination.totalPages 
          }))
        }
      }
    } catch (error) {
      console.error('Failed to fetch follow-ups:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateStats = (data: FollowUp[]) => {
    setStats({
      total: data.length,
      pending: data.filter(f => f.status === 'PENDING').length,
      overdue: data.filter(f => f.status === 'OVERDUE').length,
      completed: data.filter(f => f.status === 'COMPLETED').length,
    })
  }

  const handleComplete = async (id: string) => {
    try {
      const response = await fetch(`/api/follow-ups/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' }),
      })
      const data = await response.json()
      if (data.success) {
        fetchFollowUps()
      }
    } catch (error) {
      console.error('Failed to complete follow-up:', error)
    }
  }

  const filteredFollowUps = followUps.filter(fu => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return fu.visitor.name.toLowerCase().includes(query) ||
           fu.assignedTo.name.toLowerCase().includes(query)
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Phone className="h-4 w-4" />
      case 'visit': return <Home className="h-4 w-4" />
      case 'message': return <MessageSquare className="h-4 w-4" />
      default: return <Bell className="h-4 w-4" />
    }
  }

  return (
    <AppLayout>
      <PageHeader title="Follow-ups" description="Manage visitor follow-ups">
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="OVERDUE">Overdue</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <DataCard
          title="Total Follow-ups"
          value={stats.total}
          icon={Bell}
        />
        <DataCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
        />
        <DataCard
          title="Overdue"
          value={stats.overdue}
          icon={AlertCircle}
          className={stats.overdue > 0 ? 'border-red-500' : ''}
        />
        <DataCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle}
          className="border-green-500"
        />
      </div>

      {/* Search */}
      <div className="mb-4">
        <SearchInput
          placeholder="Search by visitor or assignee..."
          value={searchQuery}
          onChange={setSearchQuery}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredFollowUps.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No follow-ups found"
          description={searchQuery ? 'Try adjusting your search' : 'No follow-ups match the current filter'}
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Visitor</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFollowUps.map((followUp) => (
                <TableRow key={followUp.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTypeIcon(followUp.type)}
                      <span className="capitalize">{followUp.type}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/visitors/${followUp.visitor.id}`}
                      className="flex items-center gap-2 hover:underline"
                    >
                      <Users className="h-4 w-4" />
                      {followUp.visitor.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {followUp.assignedTo.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      {formatDate(followUp.dueDate)}
                      {followUp.status === 'OVERDUE' && (
                        <span className="ml-2 text-xs text-red-600">(Overdue)</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={followUp.status} type="followUp" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/visitors/${followUp.visitor.id}`}>
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                      </Link>
                      {followUp.status !== 'COMPLETED' && followUp.status !== 'CANCELLED' && (
                        <Button
                          size="sm"
                          onClick={() => handleComplete(followUp.id)}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Complete
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {pagination.totalPages > 0 && (
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Show</span>
            <Select
              value={pagination.limit.toString()}
              onValueChange={(value) => setPagination({ ...pagination, page: 1, limit: parseInt(value) })}
            >
              <SelectTrigger className="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">per page</span>
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                {pagination.page > 1 ? (
                  <PaginationPrevious onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })} />
                ) : (
                  <PaginationPrevious className="opacity-50 pointer-events-none" />
                )}
              </PaginationItem>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => (
                <PaginationItem key={i + 1}>
                  <PaginationLink isActive={pagination.page === i + 1} onClick={() => setPagination({ ...pagination, page: i + 1 })}>
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                {pagination.page < pagination.totalPages ? (
                  <PaginationNext onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })} />
                ) : (
                  <PaginationNext className="opacity-50 pointer-events-none" />
                )}
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </AppLayout>
  )
}