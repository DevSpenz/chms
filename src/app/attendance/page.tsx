'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AppLayout, PageHeader, DataCard, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  ClipboardCheck,
  Users,
  Calendar,
  TrendingUp,
  UserCheck,
  Plus,
  Check,
  X,
  Church,
  UsersRound,
  BarChart3,
  History,
} from 'lucide-react'
import { formatDate } from '@/lib/helpers'
import { useAuthStore } from '@/store'

interface Member {
  id: string
  name: string
  phone: string | null
  email: string | null
  cellGroup: { id: string; name: string } | null
}

interface CellGroup {
  id: string
  name: string
  leader: { name: string } | null
  _count: { members: number }
}

interface AttendanceRecord {
  id: string
  type: string
  date: string
  notes: string | null
  member: {
    id: string
    name: string
    phone: string | null
    email: string | null
    cellGroup: { id: string; name: string } | null
  }
  recordedBy: { id: string; name: string } | null
}

interface Summary {
  totalMembers: number
  todayAttendance: number
  weekAttendance: number
  monthAttendanceCount: number
  attendanceByType: Array<{ type: string; count: number }>
  weeklyTrend: Array<{ week: string; date: string; count: number }>
  attendanceByCellGroup: Array<{ name: string; count: number }>
  recentAttendance: Array<{
    id: string
    type: string
    date: string
    member: { id: string; name: string }
  }>
}

const ATTENDANCE_TYPES = [
  { value: 'SUNDAY_SERVICE', label: 'Sunday Service' },
  { value: 'MIDWEEK_SERVICE', label: 'Midweek Service' },
  { value: 'CELL_GROUP', label: 'Cell Group Meeting' },
  { value: 'PRAYER_MEETING', label: 'Prayer Meeting' },
  { value: 'SPECIAL_EVENT', label: 'Special Event' },
]

function AttendanceContent() {
  const { user } = useAuthStore()
  const searchParams = useSearchParams()
  const [summary, setSummary] = useState<Summary | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [cellGroups, setCellGroups] = useState<CellGroup[]>([])
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('service')
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [historyFilter, setHistoryFilter] = useState({
    type: 'all',
    date: new Date().toISOString().split('T')[0],
  })

  const [recordForm, setRecordForm] = useState({
    type: 'SUNDAY_SERVICE',
    date: new Date().toISOString().split('T')[0],
    cellGroupId: '',
    notes: '',
  })

  useEffect(() => {
    // Check URL params for pre-selection
    const typeParam = searchParams.get('type')
    const cellGroupIdParam = searchParams.get('cellGroupId')
    
    if (typeParam || cellGroupIdParam) {
      setRecordForm(prev => ({
        ...prev,
        type: typeParam || 'CELL_GROUP',
        cellGroupId: cellGroupIdParam || '',
      }))
      setIsRecordDialogOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    fetchSummary()
    fetchMembers()
    fetchCellGroups()
    fetchHistory()
  }, [historyFilter])

  const fetchSummary = async () => {
    try {
      const response = await fetch('/api/attendance/summary')
      const data = await response.json()
      if (data.success) {
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Failed to fetch summary:', error)
    }
  }

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/members?status=ACTIVE')
      const data = await response.json()
      if (data.success) {
        setMembers(data.members)
      }
    } catch (error) {
      console.error('Failed to fetch members:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCellGroups = async () => {
    try {
      const response = await fetch('/api/cell-groups')
      const data = await response.json()
      if (data.success) {
        setCellGroups(data.cellGroups)
      }
    } catch (error) {
      console.error('Failed to fetch cell groups:', error)
    }
  }

  const fetchHistory = async () => {
    try {
      const params = new URLSearchParams()
      if (historyFilter.type !== 'all') {
        params.set('type', historyFilter.type)
      }
      if (historyFilter.date) {
        params.set('date', historyFilter.date)
      }

      const response = await fetch(`/api/attendance?${params.toString()}`)
      const data = await response.json()
      if (data.success) {
        setAttendanceHistory(data.attendance)
      }
    } catch (error) {
      console.error('Failed to fetch history:', error)
    }
  }

  const handleRecordAttendance = async () => {
    if (selectedMembers.size === 0) return

    try {
      let memberIdsToRecord = Array.from(selectedMembers)

      // If cell group is selected for CELL_GROUP type, filter members
      if (recordForm.type === 'CELL_GROUP' && recordForm.cellGroupId) {
        memberIdsToRecord = memberIdsToRecord.filter(id => {
          const member = members.find(m => m.id === id)
          return member?.cellGroup?.id === recordForm.cellGroupId
        })
      }

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberIds: memberIdsToRecord,
          type: recordForm.type,
          date: recordForm.date,
          notes: recordForm.notes,
          recordedById: user?.id,
        }),
      })

      const data = await response.json()
      if (data.success) {
        setIsRecordDialogOpen(false)
        setSelectedMembers(new Set())
        setRecordForm({
          type: 'SUNDAY_SERVICE',
          date: new Date().toISOString().split('T')[0],
          cellGroupId: '',
          notes: '',
        })
        fetchSummary()
        fetchHistory()
      }
    } catch (error) {
      console.error('Failed to record attendance:', error)
    }
  }

  const toggleMemberSelection = (memberId: string) => {
    const newSelected = new Set(selectedMembers)
    if (newSelected.has(memberId)) {
      newSelected.delete(memberId)
    } else {
      newSelected.add(memberId)
    }
    setSelectedMembers(newSelected)
  }

  const toggleAllMembers = () => {
    const filteredMembers = getFilteredMembers()
    if (selectedMembers.size === filteredMembers.length) {
      setSelectedMembers(new Set())
    } else {
      setSelectedMembers(new Set(filteredMembers.map(m => m.id)))
    }
  }

  const getFilteredMembers = () => {
    let filtered = members

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.phone?.includes(searchQuery) ||
        m.email?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by cell group for cell group attendance
    if (recordForm.type === 'CELL_GROUP' && recordForm.cellGroupId) {
      filtered = filtered.filter(m => m.cellGroup?.id === recordForm.cellGroupId)
    }

    return filtered
  }

  const getAttendanceTypeLabel = (type: string) => {
    return ATTENDANCE_TYPES.find(t => t.value === type)?.label || type
  }

  return (
    <AppLayout>
      <PageHeader title="Attendance" description="Track service and cell group attendance">
        <Button onClick={() => setIsRecordDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Record Attendance
        </Button>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <DataCard
          title="Today's Attendance"
          value={summary?.todayAttendance || 0}
          description="Members present today"
          icon={UserCheck}
        />
        <DataCard
          title="This Week"
          value={summary?.weekAttendance || 0}
          description="Unique attendees this week"
          icon={Calendar}
        />
        <DataCard
          title="This Month"
          value={summary?.monthAttendanceCount || 0}
          description="Total attendance records"
          icon={TrendingUp}
        />
        <DataCard
          title="Total Members"
          value={summary?.totalMembers || 0}
          description="Active members"
          icon={Users}
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="service">
            <Church className="h-4 w-4 mr-2" />
            Services
          </TabsTrigger>
          <TabsTrigger value="cellgroup">
            <UsersRound className="h-4 w-4 mr-2" />
            Cell Groups
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            History
          </TabsTrigger>
          <TabsTrigger value="reports">
            <BarChart3 className="h-4 w-4 mr-2" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* Services Tab */}
        <TabsContent value="service">
          <Card>
            <CardHeader>
              <CardTitle>Service Attendance</CardTitle>
              <CardDescription>
                Attendance by service type this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {ATTENDANCE_TYPES.filter(t => t.value !== 'CELL_GROUP').map((type) => {
                  const typeData = summary?.attendanceByType.find(a => a.type === type.value)
                  return (
                    <Card key={type.value}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">{type.label}</p>
                            <p className="text-2xl font-bold">{typeData?.count || 0}</p>
                          </div>
                          <ClipboardCheck className="h-8 w-8 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cell Groups Tab */}
        <TabsContent value="cellgroup">
          <Card>
            <CardHeader>
              <CardTitle>Cell Group Attendance</CardTitle>
              <CardDescription>
                Attendance by cell group this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              {summary?.attendanceByCellGroup && summary.attendanceByCellGroup.length > 0 ? (
                <div className="space-y-4">
                  {summary.attendanceByCellGroup.map((cg, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <UsersRound className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium">{cg.name}</span>
                      </div>
                      <Badge variant="secondary">{cg.count} attendance records</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={UsersRound}
                  title="No cell group attendance"
                  description="Record cell group attendance to see statistics here"
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Attendance History</CardTitle>
              <CardDescription>
                View past attendance records
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Select value={historyFilter.type} onValueChange={(value) => setHistoryFilter({ ...historyFilter, type: value })}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {ATTENDANCE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="date"
                  value={historyFilter.date}
                  onChange={(e) => setHistoryFilter({ ...historyFilter, date: e.target.value })}
                  className="w-full sm:w-48"
                />
              </div>

              {/* History Table */}
              {attendanceHistory.length === 0 ? (
                <EmptyState
                  icon={History}
                  title="No attendance records"
                  description="No attendance found for the selected filters"
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="hidden md:table-cell">Cell Group</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceHistory.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          <p className="font-medium">{record.member.name}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{getAttendanceTypeLabel(record.type)}</Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {record.member.cellGroup?.name || '-'}
                        </TableCell>
                        <TableCell>
                          {formatDate(record.date, 'MMM d, yyyy')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Trend</CardTitle>
              <CardDescription>
                Sunday service attendance over the last 4 weeks
              </CardDescription>
            </CardHeader>
            <CardContent>
              {summary?.weeklyTrend && summary.weeklyTrend.length > 0 ? (
                <div className="space-y-4">
                  {summary.weeklyTrend.map((week, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <div className="w-24 text-sm text-muted-foreground">{week.week}</div>
                      <div className="flex-1">
                        <div className="h-8 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min((week.count / (summary?.totalMembers || 1)) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="w-16 text-right font-medium">{week.count}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No trend data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Record Attendance Dialog */}
      <Dialog open={isRecordDialogOpen} onOpenChange={setIsRecordDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Record Attendance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
            {/* Form Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={recordForm.type}
                  onValueChange={(value) => setRecordForm({ ...recordForm, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ATTENDANCE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={recordForm.date}
                  onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
                />
              </div>
            </div>

            {recordForm.type === 'CELL_GROUP' && (
              <div className="space-y-2">
                <Label>Cell Group</Label>
                <Select
                  value={recordForm.cellGroupId}
                  onValueChange={(value) => setRecordForm({ ...recordForm, cellGroupId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select cell group" />
                  </SelectTrigger>
                  <SelectContent>
                    {cellGroups.map((cg) => (
                      <SelectItem key={cg.id} value={cg.id}>
                        {cg.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={recordForm.notes}
                onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                rows={2}
                placeholder="Optional notes"
              />
            </div>

            {/* Member Selection */}
            <div className="flex-1 overflow-hidden flex flex-col border rounded-lg">
              <div className="flex items-center justify-between p-3 border-b bg-muted/50">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedMembers.size === getFilteredMembers().length && getFilteredMembers().length > 0}
                    onCheckedChange={toggleAllMembers}
                  />
                  <span className="font-medium">Select All</span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48"
                  />
                  <Badge variant="secondary">{selectedMembers.size} selected</Badge>
                </div>
              </div>
              <ScrollArea className="flex-1 h-[300px]">
                <div className="p-2">
                  {getFilteredMembers().map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer"
                      onClick={() => toggleMemberSelection(member.id)}
                    >
                      <Checkbox
                        checked={selectedMembers.has(member.id)}
                        onCheckedChange={() => toggleMemberSelection(member.id)}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{member.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.cellGroup?.name || 'No cell group'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setIsRecordDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleRecordAttendance}
                disabled={selectedMembers.size === 0}
              >
                <Check className="h-4 w-4 mr-2" />
                Record ({selectedMembers.size})
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}

function AttendanceWithParams() {
  return <AttendanceContent />
}

export default function AttendancePage() {
  return (
    <Suspense fallback={
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    }>
      <AttendanceWithParams />
    </Suspense>
  )
}
