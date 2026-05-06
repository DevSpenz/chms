import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/settings - Get all settings
export async function GET() {
  try {
    const settings = await db.setting.findMany({
      orderBy: { category: 'asc' },
    })

    // Group settings by category
    const groupedSettings = settings.reduce((acc, setting) => {
      const category = setting.category || 'general'
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(setting)
      return acc
    }, {} as Record<string, typeof settings>)

    return NextResponse.json({ success: true, settings: groupedSettings })
  } catch (error) {
    console.error('Get settings error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// POST /api/settings - Create or update setting
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { key, value, category, description } = data

    if (!key || value === undefined) {
      return NextResponse.json(
        { error: 'Key and value are required' },
        { status: 400 }
      )
    }

    const setting = await db.setting.upsert({
      where: { key },
      update: { value, category, description },
      create: { key, value, category, description },
    })

    return NextResponse.json({ success: true, setting })
  } catch (error) {
    console.error('Save setting error:', error)
    return NextResponse.json(
      { error: 'Failed to save setting' },
      { status: 500 }
    )
  }
}

// PUT /api/settings - Bulk update settings
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { settings } = data

    if (!Array.isArray(settings)) {
      return NextResponse.json(
        { error: 'Settings must be an array' },
        { status: 400 }
      )
    }

    // Update each setting
    const updates = await Promise.all(
      settings.map((setting) =>
        db.setting.upsert({
          where: { key: setting.key },
          update: { value: setting.value },
          create: { key: setting.key, value: setting.value },
        })
      )
    )

    return NextResponse.json({ success: true, updated: updates.length })
  } catch (error) {
    console.error('Bulk update settings error:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
