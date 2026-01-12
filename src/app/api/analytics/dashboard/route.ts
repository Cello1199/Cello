import { NextRequest, NextResponse } from 'next/server'
import { analyticsService } from '@/services/analytics.service'

export async function GET(request: NextRequest) {
  try {
    const stats = await analyticsService.getDashboardStats()

    return NextResponse.json(stats)
  } catch (error: any) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch dashboard stats' },
      { status: 400 }
    )
  }
}
