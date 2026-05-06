'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { AppLayout, PageHeader, StatusBadge, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
  ArrowLeft,
  MapPin,
  Clock,
  User,
  Users,
  Calendar,
  Phone,
  Mail,
  Edit,
  UserPlus,
  Eye,
  ClipboardCheck,
} from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/helpers'

interface CellGroup {
  id: string
  name: string
  description: string | null
  location: string | null
  meetingDay: string | null
  meetingTime: string | null
  isActive: boolean
  leader: { id: string; name: string; email: string | null; phone: string | null } | null
  district: { id: string; name: string } | null
  members: Array<{
    id: string
    name: string
    phone: string | null
    email: string | null
    membershipStatus: string
    joinDate: string
  }>
  _count: { members: number }
}

interface Member {
  id: string
  name: string
  phone: string | null
  email: string | null
  membershipStatus: string
  cellGroupId: string | null
}

export default function CellGroupDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [cellGroup, setCellGroup] = useState<CellGroup | null>(null)
  const [availableMembers, setAvailableMembers] = useState<Member[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false)
  const [selectedMemberId, setSelectedMemberId] = useState('')

  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    location: '',
    meetingDay: '',
    meetingTime: '',
  })

  useEffect(() => {
    fetchCellGroup()
    fetchAvailableMembers()
  }, [params.id])

  const fetchCellGroup = async () => {
    try {
      const response = await fetch(`/api/cell-groups/${params.id}`)
      const data = await response.json()
      if (data.success) {
        setCellGroup(data.cellGroup)
        setEditFormData({
          name: data.cellGroup.name,
          description: data.cellGroup.description || '',
          location: data.cellGroup.location || '',
          meetingDay: data.cellGroup.meetingDay || '',
          meetingTime: data.cellGroup.meetingTime || '',
        })
      } else {
        router.push('/cell-groups')
      }
    } catch (error) {
      console.error('Failed to fetch cell group:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAvailableMembers = async () => {
    try {
      const response = await fetch('/api/members?limit=100')
      const data = await response.json()
      if (data.success) {
        setAvailableMembers(data.members)
      }
    } catch (error) {
      console.error('Failed to fetch members:', error)
    }
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/cell-groups', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: params.id,
          ...editFormData,
        }),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsEditDialogOpen(false)
        fetchCellGroup()
      }
    } catch (error) {
      console.error('Failed to update cell group:', error)
    }
  }

  const handleAddMember = async () => {
    if (!selectedMemberId) return
    
    try {
      const response = await fetch(`/api/members/${selectedMemberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cellGroupId: params.id }),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsAddMemberDialogOpen(false)
        setSelectedMemberId('')
        fetchCellGroup()
        fetchAvailableMembers()
      }
    } catch (error) {
      console.error('Failed to add member:', error)
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    try {
      const response = await fetch(`/api/members/${memberId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cellGroupId: null }),
      })
      
      const data = await response.json()
      if (data.success) {
        fetchCellGroup()
        fetchAvailableMembers()
      }
    } catch (error) {
      console.error('Failed to remove member:', error)
    }
  }

  const DAYS_OF_WEEK = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ]

  // Filter members not in this cell group
  const membersNotInGroup = availableMembers.filter(
    m => m.cellGroupId !== params.id
  )

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    )
  }

  if (!cellGroup) {
    return (
      <AppLayout>
        <EmptyState
          icon={Users}
          title="Cell group not found"
          description="The cell group you're looking for doesn't exist."
          action={
            <Link href="/cell-groups">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Cell Groups
              </Button>
            </Link>
          }
        />
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <PageHeader title={cellGroup.name} description={cellGroup.description || 'Cell Group Details'}>
        <div className="flex gap-2 flex-wrap">
          <Link href="/cell-groups">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <Link href={`/attendance?type=CELL_GROUP&cellGroupId=${cellGroup.id}`}>
            <Button variant="outline">
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Record Attendance
            </Button>
          </Link>
          <Button onClick={() => setIsEditDialogOpen(true)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Info Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status</span>
              <Badge variant={cellGroup.isActive ? "default" : "secondary"}>
                {cellGroup.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            
            {cellGroup.leader && (
              <div className="space-y-1">
                <span className="text-sm text-muted-foreground">Leader</span>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <div>
                    <p className="font-medium">{cellGroup.leader.name}</p>
                    {cellGroup.leader.phone && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {cellGroup.leader.phone}
                      </p>
                    )}
                    {cellGroup.leader.email && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {cellGroup.leader.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {cellGroup.district && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">District</span>
                <Badge variant="outline">{cellGroup.district.name}</Badge>
              </div>
            )}

            {cellGroup.location && (
              <div className="space-y-1">
                <span className="text-sm text-muted-foreground">Location</span>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{cellGroup.location}</span>
                </div>
              </div>
            )}

            {(cellGroup.meetingDay || cellGroup.meetingTime) && (
              <div className="space-y-1">
                <span className="text-sm text-muted-foreground">Meeting Schedule</span>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>
                    {cellGroup.meetingDay || 'TBD'}
                    {cellGroup.meetingTime && ` at ${cellGroup.meetingTime}`}
                  </span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Members</span>
                <span className="font-bold text-lg">{cellGroup._count.members}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Members Tab */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Members</CardTitle>
            <Button size="sm" onClick={() => setIsAddMemberDialogOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </CardHeader>
          <CardContent>
            {cellGroup.members.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No members yet"
                description="Add members to this cell group"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Contact</TableHead>
                    <TableHead className="hidden lg:table-cell">Status</TableHead>
                    <TableHead className="hidden xl:table-cell">Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cellGroup.members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <p className="font-medium">{member.name}</p>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="space-y-1">
                          {member.phone && (
                            <p className="text-sm flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {member.phone}
                            </p>
                          )}
                          {member.email && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {member.email}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <StatusBadge status={member.membershipStatus} type="member" />
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <p className="text-sm">{formatDate(member.joinDate)}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Link href={`/members/${member.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveMember(member.id)}
                          >
                            Remove
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Cell Group</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={editFormData.location}
                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meetingDay">Meeting Day</Label>
                <Select
                  value={editFormData.meetingDay}
                  onValueChange={(value) => setEditFormData({ ...editFormData, meetingDay: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS_OF_WEEK.map((day) => (
                      <SelectItem key={day} value={day}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="meetingTime">Meeting Time</Label>
                <Input
                  id="meetingTime"
                  type="time"
                  value={editFormData.meetingTime}
                  onChange={(e) => setEditFormData({ ...editFormData, meetingTime: e.target.value })}
                />
              </div>
            </div>
            <Button type="submit" className="w-full">
              Save Changes
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={isAddMemberDialogOpen} onOpenChange={setIsAddMemberDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Member to Cell Group</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="member">Select Member</Label>
              <Select
                value={selectedMemberId}
                onValueChange={setSelectedMemberId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {membersNotInGroup.length === 0 ? (
                    <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                      No available members to add
                    </div>
                  ) : (
                    membersNotInGroup.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsAddMemberDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddMember} disabled={!selectedMemberId}>
                Add Member
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
