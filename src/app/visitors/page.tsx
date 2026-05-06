'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, StatusBadge, SearchInput, EmptyState } from '@/components/shared'
import { Card, CardContent } from '@/components/ui/card'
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Users,
  UserPlus,
  Eye,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { formatDate, formatRelativeTime, getVisitorStatusLabel } from '@/lib/helpers'
import Link from 'next/link'

interface Visitor {
  id: string
  name: string
  phone: string | null
  email: string | null
  location: string | null
  status: string
  notes: string | null
  firstVisitDate: string
  assignedLeader: { id: string; name: string } | null
  visits: { date: string; visitNumber: number }[]
  followUps: { 
    id: string
    dueDate: string
    status: string
    assignedTo: { name: string }
  }[]
}

interface Leader {
  id: string
  name: string
  role: string
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [leaders, setLeaders] = useState<Leader[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [createFollowUp, setCreateFollowUp] = useState(false)
  const [followUpData, setFollowUpData] = useState({
    type: 'phone',
    assignedToId: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  })
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    location: '',
    notes: '',
    assignedLeaderId: '',
  })

  useEffect(() => {
    fetchVisitors()
    fetchLeaders()
  }, [statusFilter, searchQuery, pagination.page, pagination.limit])

  const fetchVisitors = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (searchQuery) params.set('search', searchQuery)
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())
      
      const response = await fetch(`/api/visitors?${params.toString()}`)
      const data = await response.json()
      if (data.success) {
        setVisitors(data.visitors)
        if (data.pagination) {
          setPagination(prev => ({ ...prev, total: data.pagination.total, totalPages: data.pagination.totalPages }))
        }
      }
    } catch (error) {
      console.error('Failed to fetch visitors:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchLeaders = async () => {
    try {
      const response = await fetch('/api/users?role=CELL_LEADER')
      const data = await response.json()
      if (data.success) {
        setLeaders(data.users)
      }
    } catch (error) {
      console.error('Failed to fetch leaders:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      const data = await response.json()
      if (data.success) {
        if (createFollowUp && followUpData.assignedToId) {
          await fetch('/api/follow-ups', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              visitorId: data.visitor.id,
              type: followUpData.type,
              assignedToId: followUpData.assignedToId,
              dueDate: followUpData.dueDate,
            }),
          })
        }
        setIsDialogOpen(false)
        setFormData({
          name: '',
          phone: '',
          email: '',
          address: '',
          location: '',
          notes: '',
          assignedLeaderId: '',
        })
        setCreateFollowUp(false)
        setFollowUpData({
          type: 'phone',
          assignedToId: '',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        })
        fetchVisitors()
      }
    } catch (error) {
      console.error('Failed to create visitor:', error)
    }
  }

  const statusOptions = [
    { value: 'all', label: 'All Visitors' },
    { value: 'NEW_VISITOR', label: 'New Visitor' },
    { value: 'SECOND_VISIT', label: 'Second Visit' },
    { value: 'THIRD_VISIT', label: 'Third Visit' },
    { value: 'CONVERTED', label: 'Converted' },
  ]

  return (
    <AppLayout>
      <PageHeader title="Visitors" description="Manage visitor pipeline and follow-ups">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Visitor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Visitor</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location/Area</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="For leader assignment"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="leader">Assign to Leader</Label>
                <Select
                  value={formData.assignedLeaderId}
                  onValueChange={(value) => setFormData({ ...formData, assignedLeaderId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select leader" />
                  </SelectTrigger>
                  <SelectContent>
                    {leaders.map((leader) => (
                      <SelectItem key={leader.id} value={leader.id}>
                        {leader.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <input
                  type="checkbox"
                  id="createFollowUp"
                  checked={createFollowUp}
                  onChange={(e) => setCreateFollowUp(e.target.checked)}
                  className="h-4 w-4"
                />
                <Label htmlFor="createFollowUp" className="font-normal">
                  Create follow-up for this visitor
                </Label>
              </div>
              {createFollowUp && (
                <div className="space-y-3 p-3 border rounded-lg">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Follow-up Type</Label>
                      <Select
                        value={followUpData.type}
                        onValueChange={(value) => setFollowUpData({ ...followUpData, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="phone">Phone Call</SelectItem>
                          <SelectItem value="visit">Home Visit</SelectItem>
                          <SelectItem value="message">Message</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Assign To</Label>
                      <Select
                        value={followUpData.assignedToId}
                        onValueChange={(value) => setFollowUpData({ ...followUpData, assignedToId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select leader" />
                        </SelectTrigger>
                        <SelectContent>
                          {leaders.map((leader) => (
                            <SelectItem key={leader.id} value={leader.id}>
                              {leader.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input
                      type="date"
                      value={followUpData.dueDate}
                      onChange={(e) => setFollowUpData({ ...followUpData, dueDate: e.target.value })}
                    />
                  </div>
                </div>
              )}
              <Button type="submit" className="w-full">
                Add Visitor
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <SearchInput
              placeholder="Search visitors..."
              value={searchQuery}
              onChange={setSearchQuery}
              className="flex-1"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Visitors Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : visitors.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No visitors found"
              description="Add your first visitor to start tracking the pipeline"
              action={
                <Button onClick={() => setIsDialogOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Visitor
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Contact</TableHead>
                  <TableHead className="hidden lg:table-cell">Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden xl:table-cell">Assigned To</TableHead>
                  <TableHead className="hidden xl:table-cell">Follow-up</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visitors.map((visitor) => (
                  <TableRow key={visitor.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{visitor.name}</p>
                        <p className="text-xs text-muted-foreground md:hidden">
                          {visitor.phone || visitor.email}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Visit #{visitor.visits.length} • {formatRelativeTime(visitor.firstVisitDate)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="space-y-1">
                        {visitor.phone && (
                          <p className="text-sm flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {visitor.phone}
                          </p>
                        )}
                        {visitor.email && (
                          <p className="text-sm flex items-center gap-1 text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {visitor.email}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <p className="text-sm flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {visitor.location || '-'}
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={visitor.status} type="visitor" />
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      {visitor.assignedLeader ? (
                        <p className="text-sm">{visitor.assignedLeader.name}</p>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      {visitor.followUps[0] && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          <span className="text-sm">
                            {formatDate(visitor.followUps[0].dueDate, 'MMM d')}
                          </span>
                          {visitor.followUps[0].status === 'OVERDUE' && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/visitors/${visitor.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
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
                  <PaginationPrevious
                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                  />
                ) : (
                  <PaginationPrevious className="opacity-50 pointer-events-none" />
                )}
              </PaginationItem>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = i + 1
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      isActive={pagination.page === pageNum}
                      onClick={() => setPagination({ ...pagination, page: pageNum })}
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              <PaginationItem>
                {pagination.page < pagination.totalPages ? (
                  <PaginationNext
                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                  />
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
