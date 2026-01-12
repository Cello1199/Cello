import { NextRequest, NextResponse } from 'next/server'
import { cardsService } from '@/services/cards.service'
import { CreateCardCopySchema } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateCardCopySchema.parse(body)

    const cardCopy = await cardsService.createCardCopy(data)

    return NextResponse.json(cardCopy, { status: 201 })
  } catch (error: any) {
    console.error('Error creating card copy:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create card copy' },
      { status: 400 }
    )
  }
}
