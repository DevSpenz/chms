import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const adminUsers = await db.user.findMany({
      where: {
        role: { in: ['ADMIN', 'HR_MANAGER'] },
      },
    })

    let created = 0
    let skipped = 0

    for (const user of adminUsers) {
      const existing = await db.staff.findUnique({
        where: { userId: user.id },
      })

      if (existing) {
        skipped++
        continue
      }

      await db.staff.create({
        data: {
          userId: user.id,
          employeeId: `EMP-${Date.now().toString().slice(-6)}`,
          jobTitle: user.role === 'ADMIN' ? 'Administrator' : 'HR Manager',
          department: 'Administration',
          employmentType: user.role === 'ADMIN' ? 'FULL_TIME' : 'FULL_TIME',
          status: 'ACTIVE',
        },
      })
      created++
    }

    return NextResponse.json({
      success: true,
      message: `Created ${created} staff records, ${skipped} already existed`,
      created,
      skipped,
    })
  } catch (error) {
    console.error('Migration error:', error)
    return NextResponse.json({ error: 'Migration failed' }, { status: 500 })
  }
}