import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const lowStock = searchParams.get('lowStock')

    const where: Record<string, unknown> = {}
    if (category && category !== 'all') where.category = category

    const items = await db.inventoryItem.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    const typedItems = items as Array<{ quantity: number; minLevel: number; unitCost: number | null }>
    let lowStockItems: Array<{ quantity: number; minLevel: number }> = []
    if (lowStock === 'true') {
      lowStockItems = typedItems.filter(item => item.quantity <= item.minLevel)
    }

    const stats = {
      total: items.length,
      totalValue: typedItems.reduce((sum, i) => sum + (i.quantity * (i.unitCost || 0)), 0),
      lowStock: typedItems.filter(i => i.quantity <= i.minLevel).length,
    }

    return NextResponse.json({ success: true, items, lowStockItems, stats })
  } catch (error) {
    console.error('Get inventory error:', error)
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, sku, category, description, quantity, minLevel, unitCost, location } = data

    if (!name || !sku) {
      return NextResponse.json({ error: 'Name and SKU are required' }, { status: 400 })
    }

    const item = await db.inventoryItem.create({
      data: {
        name,
        sku,
        category: category || 'GENERAL',
        description,
        quantity: quantity ? parseInt(quantity) : 0,
        minLevel: minLevel ? parseInt(minLevel) : 0,
        unitCost: unitCost ? parseFloat(unitCost) : null,
        location,
      },
    })

    return NextResponse.json({ success: true, item })
  } catch (error) {
    console.error('Create inventory error:', error)
    return NextResponse.json({ error: 'Failed to create inventory item' }, { status: 500 })
  }
}