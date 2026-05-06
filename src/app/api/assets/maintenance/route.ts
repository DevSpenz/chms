import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { assetId, type, date, cost, description, performedBy } = data

    if (!assetId || !type) {
      return NextResponse.json({ error: 'Asset ID and type are required' }, { status: 400 })
    }

    const maintenance = await db.assetMaintenance.create({
      data: {
        assetId,
        type,
        date: date ? new Date(date) : new Date(),
        cost: cost ? parseFloat(cost) : 0,
        description,
        performedBy,
      },
    })

    const asset = await db.asset.update({
      where: { id: assetId },
      data: {
        lastServiceDate: new Date(),
        status: 'ACTIVE',
      },
    })

    return NextResponse.json({ success: true, maintenance, asset })
  } catch (error) {
    console.error('Create maintenance error:', error)
    return NextResponse.json({ error: 'Failed to create maintenance record' }, { status: 500 })
  }
}