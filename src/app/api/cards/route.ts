import { NextRequest, NextResponse } from 'next/server'
import { cardsService } from '@/services/cards.service'
import { CreateCardSchema, SearchCardsSchema } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const params = Object.fromEntries(searchParams.entries())

    // Parse query params
    const searchData = SearchCardsSchema.parse({
      query: params.query,
      game: params.game,
      set: params.set,
      status: params.status,
      condition: params.condition,
      isGraded: params.isGraded === 'true',
      locationId: params.locationId,
      tags: params.tags ? params.tags.split(',') : undefined,
      minValue: params.minValue ? parseFloat(params.minValue) : undefined,
      maxValue: params.maxValue ? parseFloat(params.maxValue) : undefined,
      minProfit: params.minProfit ? parseFloat(params.minProfit) : undefined,
      maxProfit: params.maxProfit ? parseFloat(params.maxProfit) : undefined,
      sortBy: params.sortBy as any,
      sortOrder: params.sortOrder as any,
      limit: params.limit ? parseInt(params.limit) : 50,
      offset: params.offset ? parseInt(params.offset) : 0,
    })

    const result = await cardsService.searchCards(searchData)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error searching cards:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to search cards' },
      { status: 400 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateCardSchema.parse(body)

    const card = await cardsService.createCard(data)

    return NextResponse.json(card, { status: 201 })
  } catch (error: any) {
    console.error('Error creating card:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create card' },
      { status: 400 }
    )
  }
}
