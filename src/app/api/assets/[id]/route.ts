import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface Params {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params

    const asset = await db.asset.findUnique({
      where: { id },
      include: {
        assetMaintenances: {
          orderBy: { date: 'desc' },
          take: 10,
        },
      },
    })

    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, asset })
  } catch (error) {
    console.error('Get asset error:', error)
    return NextResponse.json({ error: 'Failed to fetch asset' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const data = await request.json()

    const asset = await db.asset.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        assetType: data.assetType,
        serialNumber: data.serialNumber,
        status: data.status,
        location: data.location,
        purchasePrice: data.purchasePrice ? parseFloat(data.purchasePrice) : undefined,
        currentValue: data.currentValue ? parseFloat(data.currentValue) : undefined,
        warrantyExpiry: data.warrantyExpiry ? new Date(data.warrantyExpiry) : undefined,
        nextServiceDate: data.nextServiceDate ? new Date(data.nextServiceDate) : undefined,
      },
    })

    return NextResponse.json({ success: true, asset })
  } catch (error) {
    console.error('Update asset error:', error)
    return NextResponse.json({ error: 'Failed to update asset' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params

    await db.asset.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete asset error:', error)
    return NextResponse.json({ error: 'Failed to delete asset' }, { status: 500 })
  }
}