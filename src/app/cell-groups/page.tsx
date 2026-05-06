'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, SearchInput, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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
  UsersRound,
  Plus,
  MapPin,
  Clock,
  User,
  Users,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'

interface CellGroup {
  id: string
  name: string
  description: string | null
  location: string | null
  meetingDay: string | null
  meetingTime: string | null
  isActive: boolean
  leader: { id: string; name: string } | null
  district: { id: string; name: string } | null
  _count: { members: number }
}

interface UserItem {
  id: string
  name: string
  role: string
}

interface District {
  id: string
  name: string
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

export default function CellGroupsPage() {
  const [cellGroups, setCellGroups] = useState<CellGroup[]>([])
  const [users, setUsers] = useState<UserItem[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState<CellGroup | null>(null)
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    meetingDay: '',
    meetingTime: '',
    leaderId: '',
    districtId: '',
  })

  useEffect(() => {
    fetchCellGroups()
    fetchUsers()
    fetchDistricts()
  }, [searchQuery])

  const fetchCellGroups = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)
      
      const response = await fetch(`/api/cell-groups?${params.toString()}`)
      const data = await response.json()
      if (data.success) {
        setCellGroups(data.cellGroups)
      }
    } catch (error) {
      console.error('Failed to fetch cell groups:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      if (data.success) {
        // Filter users who can be cell leaders
        setUsers(data.users.filter((u: UserItem) => 
          ['ADMIN', 'DISTRICT_LEADER', 'CELL_LEADER'].includes(u.role)
        ))
      }
    } catch (error) {
      console.error('Failed to fetch users:', error)
    }
  }

  const fetchDistricts = async () => {
    try {
      const response = await fetch('/api/districts')
      const data = await response.json()
      if (data.success) {
        setDistricts(data.districts)
      }
    } catch (error) {
      console.error('Failed to fetch districts:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = '/api/cell-groups'
      const method = editingGroup ? 'PUT' : 'POST'
      const body = editingGroup 
        ? { ...formData, id: editingGroup.id }
        : formData

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      
      const data = await response.json()
      if (data.success) {
        setIsDialogOpen(false)
        setEditingGroup(null)
        setFormData({
          name: '',
          description: '',
          location: '',
          meetingDay: '',
          meetingTime: '',
          leaderId: '',
          districtId: '',
        })
        fetchCellGroups()
      }
    } catch (error) {
      console.error('Failed to save cell group:', error)
    }
  }

  const handleEdit = (group: CellGroup) => {
    setEditingGroup(group)
    setFormData({
      name: group.name,
      description: group.description || '',
      location: group.location || '',
      meetingDay: group.meetingDay || '',
      meetingTime: group.meetingTime || '',
      leaderId: group.leader?.id || '',
      districtId: group.district?.id || '',
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteGroupId) return
    
    try {
      const response = await fetch(`/api/cell-groups/${deleteGroupId}`, {
        method: 'DELETE',
      })
      
      const data = await response.json()
      if (data.success) {
        setDeleteGroupId(null)
        fetchCellGroups()
      }
    } catch (error) {
      console.error('Failed to delete cell group:', error)
    }
  }

  const openNewDialog = () => {
    setEditingGroup(null)
    setFormData({
      name: '',
      description: '',
      location: '',
      meetingDay: '',
      meetingTime: '',
      leaderId: '',
      districtId: '',
    })
    setIsDialogOpen(true)
  }

  // Calculate stats
  const totalGroups = cellGroups.length
  const activeGroups = cellGroups.filter(g => g.isActive).length
  const totalMembers = cellGroups.reduce((sum, g) => sum + g._count.members, 0)
  const groupsWithoutLeaders = cellGroups.filter(g => !g.leader).length

  return (
    <AppLayout>
      <PageHeader title="Cell Groups" description="Manage small groups and fellowship cells">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Cell Group
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingGroup ? 'Edit Cell Group' : 'Add New Cell Group'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Youth Cell Group, Women's Fellowship"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Brief description of the group"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Meeting Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Main Church Hall"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="leader">Leader</Label>
                  <Select
                    value={formData.leaderId}
                    onValueChange={(value) => setFormData({ ...formData, leaderId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select leader" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="meetingDay">Meeting Day</Label>
                  <Select
                    value={formData.meetingDay}
                    onValueChange={(value) => setFormData({ ...formData, meetingDay: value })}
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
                    value={formData.meetingTime}
                    onChange={(e) => setFormData({ ...formData, meetingTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Select
                  value={formData.districtId}
                  onValueChange={(value) => setFormData({ ...formData, districtId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district.id} value={district.id}>
                        {district.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                {editingGroup ? 'Update Cell Group' : 'Create Cell Group'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
            <UsersRound className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGroups}</div>
            <p className="text-xs text-muted-foreground">Active cell groups</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">In all cell groups</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
            <div className="h-2 w-2 rounded-full bg-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGroups}</div>
            <p className="text-xs text-muted-foreground">Currently meeting</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Need Leaders</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{groupsWithoutLeaders}</div>
            <p className="text-xs text-muted-foreground">Groups without assigned leaders</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <SearchInput
            placeholder="Search cell groups..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      {/* Cell Groups Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : cellGroups.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No cell groups found"
          description="Create your first cell group to organize members into small groups"
          action={
            <Button onClick={openNewDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Cell Group
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cellGroups.map((group) => (
            <Card key={group.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{group.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={group.isActive ? "default" : "secondary"}>
                        {group.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      {group.district && (
                        <Badge variant="outline">{group.district.name}</Badge>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/cell-groups/${group.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEdit(group)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => setDeleteGroupId(group.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {group.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {group.description}
                  </p>
                )}
                <div className="space-y-2 text-sm">
                  {group.leader && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>Leader: {group.leader.name}</span>
                    </div>
                  )}
                  {group.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{group.location}</span>
                    </div>
                  )}
                  {(group.meetingDay || group.meetingTime) && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>
                        {group.meetingDay || 'TBD'}
                        {group.meetingTime && ` at ${group.meetingTime}`}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {group._count.members} member{group._count.members !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <Link href={`/cell-groups/${group.id}`}>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteGroupId} onOpenChange={() => setDeleteGroupId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Cell Group</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this cell group? This action cannot be undone.
              Members in this group will become unassigned.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  )
}
