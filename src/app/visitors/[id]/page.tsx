'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { AppLayout, PageHeader, StatusBadge, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  UserCheck,
  UserPlus,
  Edit,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Users,
  Bell,
  Check,
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { formatDate, formatRelativeTime, getVisitorStatusLabel, getFollowUpStatusLabel } from '@/lib/helpers'
import Link from 'next/link'

interface Visitor {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  location: string | null
  status: string
  notes: string | null
  firstVisitDate: string
  conversionDate: string | null
  assignedLeader: { id: string; name: string; email: string; phone: string } | null
  visits: { 
    id: string
    visitNumber: number
    date: string
    serviceType: string | null
    notes: string | null
  }[]
  followUps: {
    id: string
    type: string
    dueDate: string
    completedAt: string | null
    status: string
    notes: string | null
    assignedTo: { id: string; name: string }
    assignedBy: { id: string; name: string } | null
  }[]
  member: { id: string; name: string } | null
}

interface CellGroup {
  id: string
  name: string
  leader: { name: string } | null
}

interface User {
  id: string
  name: string
  email: string
  role: string
}

export default function VisitorProfilePage() {
  const params = useParams()
  const router = useRouter()
  const [visitor, setVisitor] = useState<Visitor | null>(null)
  const [cellGroups, setCellGroups] = useState<CellGroup[]>([])
  const [leaders, setLeaders] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false)
  const [selectedCellGroup, setSelectedCellGroup] = useState('')
  const [isRecordVisitOpen, setIsRecordVisitOpen] = useState(false)
  const [visitNotes, setVisitNotes] = useState('')
  const [isFollowUpDialogOpen, setIsFollowUpDialogOpen] = useState(false)
  const [followUpForm, setFollowUpForm] = useState({
    type: 'phone',
    assignedToId: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  })

  useEffect(() => {
    fetchVisitor()
    fetchCellGroups()
    fetchLeaders()
  }, [params.id])

  const fetchVisitor = async () => {
    try {
      const response = await fetch(`/api/visitors/${params.id}`)
      const data = await response.json()
      if (data.success) {
        setVisitor(data.visitor)
      } else {
        router.push('/visitors')
      }
    } catch (error) {
      console.error('Failed to fetch visitor:', error)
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

  const fetchLeaders = async () => {
    try {
      const response = await fetch('/api/users?role=all')
      const data = await response.json()
      if (data.success) {
        setLeaders(data.users)
      }
    } catch (error) {
      console.error('Failed to fetch leaders:', error)
    }
  }

  const handleRecordVisit = async () => {
    try {
      const response = await fetch(`/api/visitors/${params.id}/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: visitNotes }),
      })
      const data = await response.json()
      if (data.success) {
        setIsRecordVisitOpen(false)
        setVisitNotes('')
        fetchVisitor()
      }
    } catch (error) {
      console.error('Failed to record visit:', error)
    }
  }

  const handleConvert = async () => {
    try {
      const response = await fetch(`/api/visitors/${params.id}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cellGroupId: selectedCellGroup }),
      })
      const data = await response.json()
      if (data.success) {
        router.push(`/members/${data.member.id}`)
      }
    } catch (error) {
      console.error('Failed to convert visitor:', error)
    }
  }

  const handleCreateFollowUp = async () => {
    try {
      const response = await fetch('/api/follow-ups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: params.id,
          type: followUpForm.type,
          assignedToId: followUpForm.assignedToId,
          dueDate: followUpForm.dueDate,
          notes: followUpForm.notes,
        }),
      })
      const data = await response.json()
      if (data.success) {
        setIsFollowUpDialogOpen(false)
        setFollowUpForm({
          type: 'phone',
          assignedToId: '',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          notes: '',
        })
        fetchVisitor()
      }
    } catch (error) {
      console.error('Failed to create follow-up:', error)
    }
  }

  const handleCompleteFollowUp = async (followUpId: string) => {
    try {
      const response = await fetch(`/api/follow-ups/${followUpId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' }),
      })
      const data = await response.json()
      if (data.success) {
        fetchVisitor()
      }
    } catch (error) {
      console.error('Failed to complete follow-up:', error)
    }
  }

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    )
  }

  if (!visitor) {
    return (
      <AppLayout>
        <EmptyState
          icon={Users}
          title="Visitor not found"
          action={
            <Link href="/visitors">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Visitors
              </Button>
            </Link>
          }
        />
      </AppLayout>
    )
  }

  const canRecordVisit = visitor.visits.length < 3 && visitor.status !== 'CONVERTED'
  const canConvert = visitor.visits.length >= 3 || visitor.status === 'THIRD_VISIT'

  return (
    <AppLayout>
      <PageHeader title={visitor.name}>
        <Link href="/visitors">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Visitor Information</span>
                <StatusBadge status={visitor.status} type="visitor" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {visitor.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{visitor.phone}</span>
                  </div>
                )}
                {visitor.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{visitor.email}</span>
                  </div>
                )}
                {visitor.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{visitor.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>First visit: {formatDate(visitor.firstVisitDate)}</span>
                </div>
              </div>
              {visitor.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Notes</p>
                    <p className="text-sm text-muted-foreground">{visitor.notes}</p>
                  </div>
                </>
              )}
              {visitor.assignedLeader && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Assigned Leader</p>
                    <p className="text-sm">{visitor.assignedLeader.name}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Visit History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Visit History</span>
                {canRecordVisit && (
                  <Dialog open={isRecordVisitOpen} onOpenChange={setIsRecordVisitOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        Record Visit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Record Visit #{visitor.visits.length + 1}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Textarea
                          placeholder="Visit notes (optional)"
                          value={visitNotes}
                          onChange={(e) => setVisitNotes(e.target.value)}
                          rows={3}
                        />
                        <Button onClick={handleRecordVisit} className="w-full">
                          Record Visit
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {visitor.visits.length === 0 ? (
                <p className="text-sm text-muted-foreground">No visits recorded</p>
              ) : (
                <div className="space-y-4">
                  {visitor.visits.map((visit, index) => (
                    <div key={visit.id} className="flex items-start gap-4">
                      <div className="rounded-full bg-primary/10 p-2">
                        <span className="font-bold text-primary">{visit.visitNumber}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{visit.serviceType || 'Service Visit'}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(visit.date, 'EEEE, MMMM d, yyyy')}
                        </p>
                        {visit.notes && (
                          <p className="text-sm text-muted-foreground mt-1">{visit.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Follow-up History */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Follow-up History</CardTitle>
                <Dialog open={isFollowUpDialogOpen} onOpenChange={setIsFollowUpDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Bell className="h-4 w-4 mr-2" />
                      Add Follow-up
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Follow-up</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select
                          value={followUpForm.type}
                          onValueChange={(value) => setFollowUpForm({ ...followUpForm, type: value })}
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
                          value={followUpForm.assignedToId}
                          onValueChange={(value) => setFollowUpForm({ ...followUpForm, assignedToId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select leader" />
                          </SelectTrigger>
                          <SelectContent>
                            {leaders.filter(u => ['ADMIN', 'DISTRICT_LEADER', 'CELL_LEADER'].includes(u.role)).map((leader) => (
                              <SelectItem key={leader.id} value={leader.id}>
                                {leader.name} ({leader.role})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input
                          type="date"
                          value={followUpForm.dueDate}
                          onChange={(e) => setFollowUpForm({ ...followUpForm, dueDate: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Notes</Label>
                        <Textarea
                          placeholder="Add any notes..."
                          value={followUpForm.notes}
                          onChange={(e) => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
                          rows={3}
                        />
                      </div>
                      <Button onClick={handleCreateFollowUp} className="w-full" disabled={!followUpForm.assignedToId}>
                        Create Follow-up
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {visitor.followUps.length === 0 ? (
                <p className="text-sm text-muted-foreground">No follow-ups recorded</p>
              ) : (
                <div className="space-y-4">
                  {visitor.followUps.map((followUp) => (
                    <div key={followUp.id} className="flex items-start gap-4 p-3 rounded-lg border">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium capitalize">{followUp.type}</span>
                          <StatusBadge status={followUp.status} type="followUp" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Assigned to: {followUp.assignedTo.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Due: {formatDate(followUp.dueDate)}
                          {followUp.status === 'OVERDUE' && (
                            <span className="text-red-500 ml-2">(Overdue)</span>
                          )}
                        </p>
                        {followUp.notes && (
                          <p className="text-sm mt-1">{followUp.notes}</p>
                        )}
                        {followUp.completedAt && (
                          <p className="text-sm text-green-600 mt-1">
                            Completed: {formatRelativeTime(followUp.completedAt)}
                          </p>
                        )}
                      </div>
                      {!followUp.completedAt && followUp.status !== 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCompleteFollowUp(followUp.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Complete
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pipeline Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['NEW_VISITOR', 'SECOND_VISIT', 'THIRD_VISIT', 'CONVERTED'].map((status, index) => {
                  const statusOrder = ['NEW_VISITOR', 'SECOND_VISIT', 'THIRD_VISIT', 'CONVERTED']
                  const currentIndex = statusOrder.indexOf(visitor.status)
                  const isComplete = index <= currentIndex || visitor.status === 'CONVERTED'
                  const isCurrent = status === visitor.status

                  return (
                    <div key={status} className="flex items-center gap-3">
                      <div className={`rounded-full p-1 ${isComplete ? 'bg-green-100' : 'bg-muted'}`}>
                        {isComplete ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border-2" />
                        )}
                      </div>
                      <span className={isCurrent ? 'font-medium' : 'text-muted-foreground'}>
                        {getVisitorStatusLabel(status)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {canConvert && visitor.status !== 'CONVERTED' && (
                <AlertDialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button className="w-full">
                      <UserCheck className="h-4 w-4 mr-2" />
                      Convert to Member
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Convert to Member</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will create a new member profile for {visitor.name}. 
                        Select a cell group to assign them to (optional).
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                      <Select value={selectedCellGroup} onValueChange={setSelectedCellGroup}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select cell group (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          {cellGroups.map((group) => (
                            <SelectItem key={group.id} value={group.id}>
                              {group.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleConvert}>
                        Convert to Member
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              {visitor.status === 'CONVERTED' && visitor.member && (
                <Link href={`/members/${visitor.member.id}`} className="block">
                  <Button className="w-full" variant="secondary">
                    <UserCheck className="h-4 w-4 mr-2" />
                    View Member Profile
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
