'use client'

import { useEffect, useState } from 'react'
import { AppLayout, PageHeader, DataCard, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatRelativeTime } from '@/lib/helpers'
import { useAuthStore } from '@/store'
import { Users, UserPlus, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react'

interface Staff {
  id: string
  userId: string
  jobTitle: string | null
  department: string | null
  employmentType: string
  status: string
  isVolunteer: boolean
  volunteerRole: string | null
  user: { id: string; name: string; email: string; phone: string | null }
}

interface Stats {
  total: number
  active: number
  volunteers: number
  onLeave: number
}

export default function HRPage() {
  const { user } = useAuthStore()
  const [staff, setStaff] = useState<Staff[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, volunteers: 0, onLeave: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('staff')
  const [staffForm, setStaffForm] = useState({
    userId: '',
    jobTitle: '',
    department: '',
    employmentType: 'FULL_TIME',
    isVolunteer: false,
    volunteerRole: '',
  })

  useEffect(() => {
    fetchStaff()
  }, [activeTab])

  const fetchStaff = async () => {
    try {
      const response = await fetch(`/api/hr`)
      const data = await response.json()
      if (data.success) {
        setStaff(data.staff)
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch staff:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const employees = staff.filter(s => !s.isVolunteer)
  const volunteers = staff.filter(s => s.isVolunteer)

  return (
    <AppLayout>
      <PageHeader title="Human Resources" description="Manage staff and volunteers">
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Staff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Staff</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Staff records are linked to existing users. Create a user account first if needed.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <DataCard title="Total Staff" value={stats.total} icon={Users} />
        <DataCard title="Active" value={stats.active} icon={CheckCircle} />
        <DataCard title="Volunteers" value={stats.volunteers} icon={Users} />
        <DataCard title="On Leave" value={stats.onLeave} icon={Calendar} />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="volunteers">Volunteers</TabsTrigger>
          <TabsTrigger value="timeoff">Time Off</TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>Staff Directory</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : employees.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No staff members"
                  description="Add your first staff member"
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employees.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.user.name}</TableCell>
                        <TableCell>{s.jobTitle || '-'}</TableCell>
                        <TableCell>{s.department || '-'}</TableCell>
                        <TableCell>{s.employmentType}</TableCell>
                        <TableCell>
                          <Badge variant={s.status === 'ACTIVE' ? 'default' : 'secondary'}>
                            {s.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="volunteers">
          <Card>
            <CardHeader>
              <CardTitle>Volunteers</CardTitle>
            </CardHeader>
            <CardContent>
              {volunteers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No volunteers"
                  description="Add volunteer records"
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {volunteers.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="font-medium">{v.user.name}</TableCell>
                        <TableCell>{v.volunteerRole || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={v.status === 'ACTIVE' ? 'default' : 'secondary'}>
                            {v.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeoff">
          <Card>
            <CardHeader>
              <CardTitle>Time Off Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center py-8">
                Time-off management coming soon. HR Managers will be able to approve/reject leave requests.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  )
}