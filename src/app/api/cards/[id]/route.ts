import { NextRequest, NextResponse } from 'next/server'
import { cardsService } from '@/services/cards.service'
import { CreateCardSchema } from '@/lib/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const card = await cardsService.getCardById(params.id)

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    return NextResponse.json(card)
  } catch (error: any) {
    console.error('Error fetching card:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch card' },
      { status: 400 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = CreateCardSchema.partial().parse(body)

    const card = await cardsService.updateCard(params.id, data)

    return NextResponse.json(card)
  } catch (error: any) {
    console.error('Error updating card:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update card' },
      { status: 400 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await cardsService.deleteCard(params.id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting card:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete card' },
      { status: 400 }
    )
  }
}
