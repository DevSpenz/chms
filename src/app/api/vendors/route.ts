import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const isActive = searchParams.get('isActive')

    const where: Record<string, unknown> = {}
    if (isActive === 'false') where.isActive = false

    const vendors = await db.vendor.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { purchaseOrders: true } },
      },
    })

    return NextResponse.json({ success: true, vendors })
  } catch (error) {
    console.error('Get vendors error:', error)
    return NextResponse.json({ error: 'Failed to fetch vendors' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, contactName, email, phone, address, paymentTerms, rating } = data

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const vendor = await db.vendor.create({
      data: {
        name,
        contactName,
        email,
        phone,
        address,
        paymentTerms,
        rating: rating ? parseInt(rating) : null,
      },
    })

    return NextResponse.json({ success: true, vendor })
  } catch (error) {
    console.error('Create vendor error:', error)
    return NextResponse.json({ error: 'Failed to create vendor' }, { status: 500 })
  }
}