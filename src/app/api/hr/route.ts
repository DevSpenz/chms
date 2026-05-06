import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const isVolunteer = searchParams.get('isVolunteer')
    const department = searchParams.get('department')

    const where: Record<string, unknown> = {}
    if (status && status !== 'all') where.status = status
    if (isVolunteer === 'true') where.isVolunteer = true
    if (department && department !== 'all') where.department = department

    const staff = await db.staff.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const stats = {
      total: staff.length,
      active: staff.filter(s => s.status === 'ACTIVE').length,
      volunteers: staff.filter(s => s.isVolunteer).length,
      onLeave: staff.filter(s => s.status === 'ON_LEAVE').length,
    }

    return NextResponse.json({ success: true, staff, stats })
  } catch (error) {
    console.error('Get staff error:', error)
    return NextResponse.json({ error: 'Failed to fetch staff' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { userId, employeeId, jobTitle, department, employmentType, salary, payType, payFrequency, isVolunteer, volunteerRole } = data

    if (!userId) {
      return NextResponse.json({ error: 'User is required' }, { status: 400 })
    }

    const existing = await db.staff.findUnique({ where: { userId } })
    if (existing) {
      return NextResponse.json({ error: 'Staff record already exists for this user' }, { status: 400 })
    }

    const staff = await db.staff.create({
      data: {
        userId,
        employeeId,
        jobTitle,
        department,
        employmentType: employmentType || 'FULL_TIME',
        salary: salary ? parseFloat(salary) : null,
        payType,
        payFrequency,
        isVolunteer: isVolunteer || false,
        volunteerRole,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json({ success: true, staff })
  } catch (error) {
    console.error('Create staff error:', error)
    return NextResponse.json({ error: 'Failed to create staff' }, { status: 500 })
  }
}