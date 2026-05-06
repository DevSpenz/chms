import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const vendorId = searchParams.get('vendorId')

    const where: Record<string, unknown> = {}
    if (status && status !== 'all') where.status = status
    if (vendorId && vendorId !== 'all') where.vendorId = vendorId

    const orders = await db.purchaseOrder.findMany({
      where,
      include: {
        vendor: true,
        items: true,
      },
      orderBy: { date: 'desc' },
    })

    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'PENDING').length,
      approved: orders.filter(o => o.status === 'APPROVED').length,
      received: orders.filter(o => o.status === 'RECEIVED').length,
      totalValue: orders.reduce((sum, o) => sum + o.total, 0),
    }

    return NextResponse.json({ success: true, orders, stats })
  } catch (error) {
    console.error('Get purchase orders error:', error)
    return NextResponse.json({ error: 'Failed to fetch purchase orders' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { vendorId, items, notes } = data

    if (!vendorId || !items || items.length === 0) {
      return NextResponse.json({ error: 'Vendor and items are required' }, { status: 400 })
    }

    const total = items.reduce((sum: number, item: { quantity: number; unitPrice: number }) => {
      return sum + (item.quantity * item.unitPrice)
    }, 0)

    const order = await db.purchaseOrder.create({
      data: {
        vendorId,
        total,
        notes,
        items: {
          create: items.map((item: { inventoryItemId?: string; description: string; quantity: number; unitPrice: number }) => ({
            inventoryItemId: item.inventoryItemId || null,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: {
        vendor: true,
        items: true,
      },
    })

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error('Create purchase order error:', error)
    return NextResponse.json({ error: 'Failed to create purchase order' }, { status: 500 })
  }
}