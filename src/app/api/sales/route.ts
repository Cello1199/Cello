import { NextRequest, NextResponse } from 'next/server'
import { salesService } from '@/services/sales.service'
import { CreateSaleSchema } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    const params = {
      startDate: searchParams.get('startDate')
        ? new Date(searchParams.get('startDate')!)
        : undefined,
      endDate: searchParams.get('endDate')
        ? new Date(searchParams.get('endDate')!)
        : undefined,
      minProfit: searchParams.get('minProfit')
        ? parseFloat(searchParams.get('minProfit')!)
        : undefined,
      maxProfit: searchParams.get('maxProfit')
        ? parseFloat(searchParams.get('maxProfit')!)
        : undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,
    }

    const result = await salesService.getSales(params)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error fetching sales:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch sales' },
      { status: 400 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateSaleSchema.parse(body)

    const sale = await salesService.createSale(data)

    return NextResponse.json(sale, { status: 201 })
  } catch (error: any) {
    console.error('Error creating sale:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create sale' },
      { status: 400 }
    )
  }
}
