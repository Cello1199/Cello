import { NextRequest, NextResponse } from 'next/server'
import { listingsService } from '@/services/listings.service'
import { CreateListingSchema } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    const params = {
      platform: searchParams.get('platform') || undefined,
      status: searchParams.get('status') as any,
      startDate: searchParams.get('startDate')
        ? new Date(searchParams.get('startDate')!)
        : undefined,
      endDate: searchParams.get('endDate')
        ? new Date(searchParams.get('endDate')!)
        : undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,
    }

    const result = await listingsService.getListings(params)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error fetching listings:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch listings' },
      { status: 400 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateListingSchema.parse(body)

    const listing = await listingsService.createListing(data)

    return NextResponse.json(listing, { status: 201 })
  } catch (error: any) {
    console.error('Error creating listing:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create listing' },
      { status: 400 }
    )
  }
}
