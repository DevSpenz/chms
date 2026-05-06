import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/media - List all media
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    const where: Record<string, unknown> = {}
    
    if (type) where.type = type

    const media = await db.media.findMany({
      where,
      include: {
        uploadedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, media })
  } catch (error) {
    console.error('Get media error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch media' },
      { status: 500 }
    )
  }
}

// POST /api/media - Create a new media entry
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { title, description, type, fileUrl, speaker, serviceDate, tags, uploadedById } = data

    if (!title || !fileUrl) {
      return NextResponse.json(
        { error: 'Title and file URL are required' },
        { status: 400 }
      )
    }

    const media = await db.media.create({
      data: {
        title,
        description,
        type: type || 'SERMON',
        fileUrl,
        speaker,
        serviceDate: serviceDate ? new Date(serviceDate) : undefined,
        tags,
        uploadedById,
      },
    })

    return NextResponse.json({ success: true, media })
  } catch (error) {
    console.error('Create media error:', error)
    return NextResponse.json(
      { error: 'Failed to create media' },
      { status: 500 }
    )
  }
}
