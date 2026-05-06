import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Seed initial data for the CHMS
export async function POST() {
  try {
    // Create default admin user
    const admin = await db.user.upsert({
      where: { email: 'admin@church.com' },
      update: {},
      create: {
        email: 'admin@church.com',
        name: 'Admin User',
        password: 'admin123',
        role: 'ADMIN',
        phone: '+1234567890',
        isActive: true,
      },
    })

    // Create some cell group leaders
    const leader1 = await db.user.upsert({
      where: { email: 'leader1@church.com' },
      update: {},
      create: {
        email: 'leader1@church.com',
        name: 'John Smith',
        password: 'demo123',
        role: 'CELL_LEADER',
        phone: '+1234567891',
        isActive: true,
      },
    })

    const leader2 = await db.user.upsert({
      where: { email: 'leader2@church.com' },
      update: {},
      create: {
        email: 'leader2@church.com',
        name: 'Mary Johnson',
        password: 'demo123',
        role: 'CELL_LEADER',
        phone: '+1234567892',
        isActive: true,
      },
    })

    // Create a district leader
    const districtLeader = await db.user.upsert({
      where: { email: 'district@church.com' },
      update: {},
      create: {
        email: 'district@church.com',
        name: 'David Williams',
        password: 'demo123',
        role: 'DISTRICT_LEADER',
        phone: '+1234567893',
        isActive: true,
      },
    })

    // Create finance officer
    const financeOfficer = await db.user.upsert({
      where: { email: 'finance@church.com' },
      update: {},
      create: {
        email: 'finance@church.com',
        name: 'Sarah Brown',
        password: 'demo123',
        role: 'FINANCE_OFFICER',
        phone: '+1234567894',
        isActive: true,
      },
    })

    // Create a district
    const district = await db.district.upsert({
      where: { id: 'district-1' },
      update: {},
      create: {
        id: 'district-1',
        name: 'North District',
        description: 'Northern area of the city',
        leaderId: districtLeader.id,
      },
    })

    // Create cell groups
    const cellGroup1 = await db.cellGroup.upsert({
      where: { id: 'cell-1' },
      update: {},
      create: {
        id: 'cell-1',
        name: 'Grace Cell Group',
        description: 'Young professionals cell group',
        location: 'North Area',
        meetingDay: 'Wednesday',
        meetingTime: '7:00 PM',
        leaderId: leader1.id,
        districtId: district.id,
        isActive: true,
      },
    })

    const cellGroup2 = await db.cellGroup.upsert({
      where: { id: 'cell-2' },
      update: {},
      create: {
        id: 'cell-2',
        name: 'Hope Cell Group',
        description: 'Families cell group',
        location: 'South Area',
        meetingDay: 'Thursday',
        meetingTime: '6:30 PM',
        leaderId: leader2.id,
        districtId: district.id,
        isActive: true,
      },
    })

    // Create sample visitors
    const visitor1 = await db.visitor.upsert({
      where: { id: 'visitor-1' },
      update: {},
      create: {
        id: 'visitor-1',
        name: 'Alice Thompson',
        phone: '+1234567001',
        email: 'alice@example.com',
        location: 'North Area',
        status: 'NEW_VISITOR',
        notes: 'First time visitor, interested in youth ministry',
        firstVisitDate: new Date(),
        assignedLeaderId: leader1.id,
      },
    })

    const visitor2 = await db.visitor.upsert({
      where: { id: 'visitor-2' },
      update: {},
      create: {
        id: 'visitor-2',
        name: 'Bob Martinez',
        phone: '+1234567002',
        email: 'bob@example.com',
        location: 'South Area',
        status: 'SECOND_VISIT',
        notes: 'Returning visitor, family of 4',
        firstVisitDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        assignedLeaderId: leader2.id,
      },
    })

    const visitor3 = await db.visitor.upsert({
      where: { id: 'visitor-3' },
      update: {},
      create: {
        id: 'visitor-3',
        name: 'Carol Davis',
        phone: '+1234567003',
        email: 'carol@example.com',
        location: 'North Area',
        status: 'THIRD_VISIT',
        notes: 'Ready for conversion discussion',
        firstVisitDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        assignedLeaderId: leader1.id,
      },
    })

    // Create visits
    await db.visit.upsert({
      where: { visitorId_visitNumber: { visitorId: visitor2.id, visitNumber: 1 } },
      update: {},
      create: {
        visitorId: visitor2.id,
        visitNumber: 1,
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        serviceType: 'Sunday Service',
      },
    })

    await db.visit.upsert({
      where: { visitorId_visitNumber: { visitorId: visitor2.id, visitNumber: 2 } },
      update: {},
      create: {
        visitorId: visitor2.id,
        visitNumber: 2,
        date: new Date(),
        serviceType: 'Sunday Service',
      },
    })

    await db.visit.upsert({
      where: { visitorId_visitNumber: { visitorId: visitor3.id, visitNumber: 1 } },
      update: {},
      create: {
        visitorId: visitor3.id,
        visitNumber: 1,
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        serviceType: 'Sunday Service',
      },
    })

    await db.visit.upsert({
      where: { visitorId_visitNumber: { visitorId: visitor3.id, visitNumber: 2 } },
      update: {},
      create: {
        visitorId: visitor3.id,
        visitNumber: 2,
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        serviceType: 'Midweek Service',
      },
    })

    await db.visit.upsert({
      where: { visitorId_visitNumber: { visitorId: visitor3.id, visitNumber: 3 } },
      update: {},
      create: {
        visitorId: visitor3.id,
        visitNumber: 3,
        date: new Date(),
        serviceType: 'Sunday Service',
      },
    })

    await db.followUp.create({
      data: {
        visitorId: visitor1.id,
        type: 'phone',
        assignedToId: leader1.id,
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: 'PENDING',
        notes: 'Initial welcome call',
      },
    })
    await db.followUp.create({
      data: {
        visitorId: visitor2.id,
        type: 'visit',
        assignedToId: leader2.id,
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'OVERDUE',
        notes: 'Follow-up visit',
      },
    })

    // Create sample members
    const member1 = await db.member.upsert({
      where: { id: 'member-1' },
      update: {},
      create: {
        id: 'member-1',
        name: 'James Wilson',
        phone: '+1234568001',
        email: 'james@church.com',
        cellGroupId: cellGroup1.id,
        joinDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
        membershipStatus: 'ACTIVE',
        gender: 'Male',
        maritalStatus: 'Married',
      },
    })

    const member2 = await db.member.upsert({
      where: { id: 'member-2' },
      update: {},
      create: {
        id: 'member-2',
        name: 'Emily Anderson',
        phone: '+1234568002',
        email: 'emily@church.com',
        cellGroupId: cellGroup1.id,
        joinDate: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
        membershipStatus: 'ACTIVE',
        gender: 'Female',
        maritalStatus: 'Single',
      },
    })

    const member3 = await db.member.upsert({
      where: { id: 'member-3' },
      update: {},
      create: {
        id: 'member-3',
        name: 'Michael Lee',
        phone: '+1234568003',
        email: 'michael@church.com',
        cellGroupId: cellGroup2.id,
        joinDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        membershipStatus: 'ACTIVE',
        gender: 'Male',
        maritalStatus: 'Married',
      },
    })

    // Create transaction categories
    const titheCategory = await db.transactionCategory.upsert({
      where: { id: 'cat-tithe' },
      update: {},
      create: {
        id: 'cat-tithe',
        name: 'Tithe',
        type: 'INCOME',
        description: 'Member tithes',
        isActive: true,
      },
    })

    const offeringCategory = await db.transactionCategory.upsert({
      where: { id: 'cat-offering' },
      update: {},
      create: {
        id: 'cat-offering',
        name: 'Offering',
        type: 'INCOME',
        description: 'General offerings',
        isActive: true,
      },
    })

    const expenseCategory = await db.transactionCategory.upsert({
      where: { id: 'cat-expense' },
      update: {},
      create: {
        id: 'cat-expense',
        name: 'Operations',
        type: 'EXPENSE',
        description: 'Church operations',
        isActive: true,
      },
    })

    const categoriesToCreate = [
      { id: 'cat-special', name: 'Special Donations', type: 'INCOME', description: 'Special project donations', isActive: true },
      { id: 'cat-building', name: 'Building Fund', type: 'INCOME', description: 'Building and renovation fund', isActive: true },
      { id: 'cat-mission', name: 'Missions', type: 'INCOME', description: 'Missions support', isActive: true },
    ]
    for (const cat of categoriesToCreate) {
      await db.transactionCategory.upsert({ where: { id: cat.id }, update: {}, create: cat })
    }

    const expenseCategories = [
      { id: 'cat-utilities', name: 'Utilities', type: 'EXPENSE', description: 'Electricity, water, internet', isActive: true },
      { id: 'cat-salaries', name: 'Salaries', type: 'EXPENSE', description: 'Staff salaries', isActive: true },
      { id: 'cat-maintenance', name: 'Maintenance', type: 'EXPENSE', description: 'Building and equipment maintenance', isActive: true },
      { id: 'cat-charity', name: 'Charity', type: 'EXPENSE', description: 'Charitable giving', isActive: true },
    ]
    for (const cat of expenseCategories) {
      await db.transactionCategory.upsert({ where: { id: cat.id }, update: {}, create: cat })
    }

    // Create sample events
    const eventsToCreate = [
      { id: 'event-1', title: 'Sunday Service', description: 'Weekly Sunday worship service', location: 'Main Sanctuary', startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), status: 'SCHEDULED', createdById: admin.id },
      { id: 'event-2', title: 'Youth Night', description: 'Monthly youth gathering', location: 'Youth Hall', startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), status: 'SCHEDULED', createdById: admin.id },
    ]
    for (const event of eventsToCreate) {
      await db.event.upsert({ where: { id: event.id }, update: {}, create: event })
    }

    // Create sample announcements
    const announcements = [
      { id: 'announce-1', title: 'Church Anniversary', content: 'Join us next month for our 25th anniversary celebration!', priority: 'HIGH', isPublished: true, publishedAt: new Date(), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), createdById: admin.id },
      { id: 'announce-2', title: 'Volunteer Meeting', content: 'All volunteers are invited to attend a planning meeting this Saturday at 10 AM.', priority: 'NORMAL', isPublished: true, publishedAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdById: admin.id },
    ]
    for (const a of announcements) {
      await db.announcement.upsert({ where: { id: a.id }, update: {}, create: a })
    }

    // Create sample attendance
    await db.attendance.create({
      data: { memberId: member1.id, date: new Date(), type: 'SUNDAY_SERVICE', recordedById: admin.id },
    })
    await db.attendance.create({
      data: { memberId: member2.id, date: new Date(), type: 'SUNDAY_SERVICE', recordedById: admin.id },
    })
    await db.attendance.create({
      data: { memberId: member3.id, date: new Date(), type: 'SUNDAY_SERVICE', recordedById: admin.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      users: { admin: admin.email, leader1: leader1.email, leader2: leader2.email },
      loginInfo: {
        admin: { email: 'admin@church.com', password: 'admin123' },
        leader: { email: 'leader1@church.com', password: 'demo123' },
      },
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json(
      { error: 'Failed to seed database' },
      { status: 500 }
    )
  }
}
