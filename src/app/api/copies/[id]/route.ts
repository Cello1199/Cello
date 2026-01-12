import { NextRequest, NextResponse } from 'next/server'
import { cardsService } from '@/services/cards.service'
import { CreateCardCopySchema } from '@/lib/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cardCopy = await cardsService.getCardCopyById(params.id)

    if (!cardCopy) {
      return NextResponse.json({ error: 'Card copy not found' }, { status: 404 })
    }

    return NextResponse.json(cardCopy)
  } catch (error: any) {
    console.error('Error fetching card copy:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch card copy' },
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
    const data = CreateCardCopySchema.partial().parse(body)

    const cardCopy = await cardsService.updateCardCopy(params.id, data)

    return NextResponse.json(cardCopy)
  } catch (error: any) {
    console.error('Error updating card copy:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update card copy' },
      { status: 400 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await cardsService.deleteCardCopy(params.id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting card copy:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete card copy' },
      { status: 400 }
    )
  }
}
