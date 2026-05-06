'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { AppLayout, PageHeader, StatusBadge, EmptyState } from '@/components/shared'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Clock,
  Edit,
  UserCheck,
} from 'lucide-react'
import { formatDate, formatRelativeTime, formatCurrency } from '@/lib/helpers'
import Link from 'next/link'

interface Member {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  dateOfBirth: string | null
  gender: string | null
  maritalStatus: string | null
  occupation: string | null
  joinDate: string
  baptismDate: string | null
  membershipStatus: string
  profilePhoto: string | null
  emergencyContact: string | null
  emergencyPhone: string | null
  notes: string | null
  cellGroup: {
    id: string
    name: string
    leader: { id: string; name: string } | null
  } | null
  attendance: {
    id: string
    date: string
    type: string
  }[]
  transactions: {
    id: string
    type: string
    amount: number
    date: string
    description: string | null
    category: { id: string; name: string } | null
  }[]
  visitor: {
    id: string
    firstVisitDate: string
    visits: { visitNumber: number; date: string }[]
  } | null
  _count: {
    attendance: number
    transactions: number
  }
}

export default function MemberProfilePage() {
  const params = useParams()
  const router = useRouter()
  const [member, setMember] = useState<Member | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchMember()
  }, [params.id])

  const fetchMember = async () => {
    try {
      const response = await fetch(`/api/members/${params.id}`)
      const data = await response.json()
      if (data.success) {
        setMember(data.member)
      } else {
        router.push('/members')
      }
    } catch (error) {
      console.error('Failed to fetch member:', error)
    } finally {
      setIsLoading(false)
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

  if (!member) {
    return (
      <AppLayout>
        <EmptyState
          icon={Users}
          title="Member not found"
          action={
            <Link href="/members">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Members
              </Button>
            </Link>
          }
        />
      </AppLayout>
    )
  }

  const totalContributions = member.transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <AppLayout>
      <PageHeader title={member.name}>
        <Link href="/members">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Member Information</span>
                <StatusBadge status={member.membershipStatus} type="member" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {member.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{member.phone}</span>
                  </div>
                )}
                {member.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{member.email}</span>
                  </div>
                )}
                {member.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{member.address}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined: {formatDate(member.joinDate)}</span>
                </div>
                {member.dateOfBirth && (
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                    <span>DOB: {formatDate(member.dateOfBirth)}</span>
                  </div>
                )}
                {member.baptismDate && (
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-muted-foreground" />
                    <span>Baptized: {formatDate(member.baptismDate)}</span>
                  </div>
                )}
              </div>

              {(member.gender || member.maritalStatus || member.occupation) && (
                <>
                  <Separator />
                  <div className="grid gap-2 sm:grid-cols-3">
                    {member.gender && (
                      <p className="text-sm"><span className="text-muted-foreground">Gender:</span> {member.gender}</p>
                    )}
                    {member.maritalStatus && (
                      <p className="text-sm"><span className="text-muted-foreground">Status:</span> {member.maritalStatus}</p>
                    )}
                    {member.occupation && (
                      <p className="text-sm"><span className="text-muted-foreground">Occupation:</span> {member.occupation}</p>
                    )}
                  </div>
                </>
              )}

              {(member.emergencyContact || member.emergencyPhone) && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Emergency Contact</p>
                    {member.emergencyContact && (
                      <p className="text-sm">{member.emergencyContact}</p>
                    )}
                    {member.emergencyPhone && (
                      <p className="text-sm text-muted-foreground">{member.emergencyPhone}</p>
                    )}
                  </div>
                </>
              )}

              {member.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-1">Notes</p>
                    <p className="text-sm text-muted-foreground">{member.notes}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Attendance History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              {member.attendance.length === 0 ? (
                <p className="text-sm text-muted-foreground">No attendance records</p>
              ) : (
                <div className="space-y-2">
                  {member.attendance.slice(0, 5).map((record) => (
                    <div key={record.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{formatDate(record.date, 'EEE, MMM d')}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {record.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contribution History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              {member.transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No contribution records</p>
              ) : (
                <div className="space-y-2">
                  {member.transactions.slice(0, 5).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div>
                        <p className="text-sm font-medium">
                          {transaction.category?.name || transaction.description || 'Contribution'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(transaction.date)}
                        </p>
                      </div>
                      <span className={`font-medium ${transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'INCOME' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Cell Group */}
          <Card>
            <CardHeader>
              <CardTitle>Cell Group</CardTitle>
            </CardHeader>
            <CardContent>
              {member.cellGroup ? (
                <div>
                  <p className="font-medium">{member.cellGroup.name}</p>
                  {member.cellGroup.leader && (
                    <p className="text-sm text-muted-foreground">
                      Leader: {member.cellGroup.leader.name}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not assigned to a cell group</p>
              )}
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Attendance</span>
                </div>
                <span className="font-medium">{member._count.attendance}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Contributions</span>
                </div>
                <span className="font-medium">{formatCurrency(totalContributions)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Journey */}
          {member.visitor && (
            <Card>
              <CardHeader>
                <CardTitle>Member Journey</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-primary/10 p-1.5">
                      <span className="text-xs font-bold text-primary">1</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">First Visit</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(member.visitor.firstVisitDate)}
                      </p>
                    </div>
                  </div>
                  {member.visitor.visits.map((visit) => (
                    <div key={visit.visitNumber} className="flex items-start gap-3">
                      <div className="rounded-full bg-primary/10 p-1.5">
                        <span className="text-xs font-bold text-primary">{visit.visitNumber + 1}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Visit #{visit.visitNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(visit.date)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-green-100 p-1.5">
                      <UserCheck className="h-3 w-3 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Became Member</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(member.joinDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
