import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface Params {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params
    const data = await request.json()
    const { status, approvedById } = data

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = { status }

    if (status === 'APPROVED') {
      updateData.approvedById = approvedById
      updateData.approvedAt = new Date()
    }

    if (status === 'RECEIVED') {
      updateData.receivedById = approvedById
      updateData.receivedAt = new Date()
      
      const order = await db.purchaseOrder.findUnique({
        where: { id },
        include: { items: true },
      })
      
      if (order) {
        for (const item of order.items) {
          if (item.inventoryItemId) {
            await db.inventoryItem.update({
              where: { id: item.inventoryItemId },
              data: {
                quantity: { increment: item.quantity }
              }
            })
          }
        }
      }
    }

    const order = await db.purchaseOrder.update({
      where: { id },
      data: updateData,
      include: {
        vendor: true,
        items: true,
      },
    })

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error('Update purchase order error:', error)
    return NextResponse.json({ error: 'Failed to update purchase order' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params

    await db.purchaseOrder.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete purchase order error:', error)
    return NextResponse.json({ error: 'Failed to delete purchase order' }, { status: 500 })
  }
}