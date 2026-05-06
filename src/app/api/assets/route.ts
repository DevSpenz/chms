import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}
    if (status && status !== 'all') where.status = status
    if (type && type !== 'all') where.assetType = type
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { serialNumber: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ]
    }

    const assets = await db.asset.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    const stats = {
      total: assets.length,
      active: assets.filter(a => a.status === 'ACTIVE').length,
      maintenance: assets.filter(a => a.status === 'MAINTENANCE').length,
      disposed: assets.filter(a => a.status === 'DISPOSED').length,
      totalValue: assets.reduce((sum, a) => sum + a.currentValue, 0),
    }

    return NextResponse.json({ success: true, assets, stats })
  } catch (error) {
    console.error('Get assets error:', error)
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { name, description, assetType, serialNumber, purchaseDate, purchasePrice, usefulLife, location, warrantyExpiry, status } = data

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const currentValue = purchasePrice ? parseFloat(purchasePrice) : 0

    const asset = await db.asset.create({
      data: {
        name,
        description,
        assetType: assetType || 'OTHER',
        serialNumber,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
        usefulLife: usefulLife ? parseInt(usefulLife) : null,
        location,
        warrantyExpiry: warrantyExpiry ? new Date(warrantyExpiry) : null,
        currentValue,
        status: status || 'ACTIVE',
      },
    })

    return NextResponse.json({ success: true, asset })
  } catch (error) {
    console.error('Create asset error:', error)
    return NextResponse.json({ error: 'Failed to create asset' }, { status: 500 })
  }
}