import { prisma } from '@/lib/prisma'
import {
  CreateCardDTO,
  CreateCardCopyDTO,
  SearchCardsDTO,
  CardCopyWithRelations,
} from '@/lib/types'
import { CardCopyStatus, Prisma } from '@prisma/client'

export class CardsService {
  // Create a new card (catalog entry)
  async createCard(data: CreateCardDTO) {
    const searchText = `${data.name} ${data.set || ''} ${data.setNumber || ''} ${data.variant || ''} ${data.game}`.toLowerCase()

    return prisma.card.create({
      data: {
        ...data,
        searchText,
      },
      include: {
        copies: true,
        media: true,
      },
    })
  }

  // Get card by ID
  async getCardById(id: string) {
    return prisma.card.findUnique({
      where: { id },
      include: {
        copies: {
          include: {
            location: true,
            purchase: true,
            listing: true,
            sale: true,
            tags: {
              include: {
                tag: true,
              },
            },
          },
        },
        media: true,
        priceSnapshots: {
          orderBy: { snapshotDate: 'desc' },
          take: 10,
        },
      },
    })
  }

  // Update card
  async updateCard(id: string, data: Partial<CreateCardDTO>) {
    const updateData: any = { ...data }

    if (data.name || data.set || data.setNumber || data.variant || data.game) {
      const card = await prisma.card.findUnique({ where: { id } })
      if (card) {
        updateData.searchText = `${data.name || card.name} ${data.set || card.set || ''} ${data.setNumber || card.setNumber || ''} ${data.variant || card.variant || ''} ${data.game || card.game}`.toLowerCase()
      }
    }

    return prisma.card.update({
      where: { id },
      data: updateData,
      include: {
        copies: true,
        media: true,
      },
    })
  }

  // Delete card
  async deleteCard(id: string) {
    return prisma.card.delete({
      where: { id },
    })
  }

  // Create card copy
  async createCardCopy(data: CreateCardCopyDTO) {
    return prisma.cardCopy.create({
      data: {
        ...data,
        acquiredAt: data.acquiredAt ? new Date(data.acquiredAt) : undefined,
      },
      include: {
        card: true,
        location: true,
        purchase: true,
        listing: true,
        sale: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    })
  }

  // Get card copy by ID
  async getCardCopyById(id: string): Promise<CardCopyWithRelations | null> {
    return prisma.cardCopy.findUnique({
      where: { id },
      include: {
        card: true,
        location: true,
        purchase: true,
        listing: true,
        sale: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    }) as Promise<CardCopyWithRelations | null>
  }

  // Update card copy
  async updateCardCopy(id: string, data: Partial<CreateCardCopyDTO>) {
    return prisma.cardCopy.update({
      where: { id },
      data: {
        ...data,
        acquiredAt: data.acquiredAt ? new Date(data.acquiredAt) : undefined,
      },
      include: {
        card: true,
        location: true,
        purchase: true,
        listing: true,
        sale: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    })
  }

  // Update card copy status
  async updateCardCopyStatus(id: string, status: CardCopyStatus) {
    // Create audit log
    const currentCopy = await prisma.cardCopy.findUnique({ where: { id } })

    if (currentCopy) {
      await prisma.auditLog.create({
        data: {
          cardCopyId: id,
          action: 'STATUS_CHANGE',
          oldValue: currentCopy.status,
          newValue: status,
        },
      })
    }

    return prisma.cardCopy.update({
      where: { id },
      data: { status },
      include: {
        card: true,
        location: true,
        purchase: true,
        listing: true,
        sale: true,
      },
    })
  }

  // Delete card copy
  async deleteCardCopy(id: string) {
    return prisma.cardCopy.delete({
      where: { id },
    })
  }

  // Search and filter cards
  async searchCards(params: SearchCardsDTO) {
    const {
      query,
      game,
      set,
      status,
      condition,
      isGraded,
      locationId,
      tags,
      minValue,
      maxValue,
      minProfit,
      maxProfit,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      limit = 50,
      offset = 0,
    } = params

    const where: Prisma.CardCopyWhereInput = {}

    // Build where clause
    if (status) where.status = status
    if (condition) where.condition = condition
    if (isGraded !== undefined) where.isGraded = isGraded
    if (locationId) where.locationId = locationId

    // Card filters
    if (game || set || query) {
      where.card = {}
      if (game) where.card.game = game
      if (set) where.card.set = { contains: set, mode: 'insensitive' }
      if (query) {
        where.card.searchText = { contains: query.toLowerCase(), mode: 'insensitive' }
      }
    }

    // Tags filter
    if (tags && tags.length > 0) {
      where.tags = {
        some: {
          tagId: { in: tags },
        },
      }
    }

    // Profit filter (requires sale)
    if (minProfit !== undefined || maxProfit !== undefined) {
      where.sale = {}
      if (minProfit !== undefined) where.sale.profit = { gte: minProfit }
      if (maxProfit !== undefined) {
        where.sale.profit = { ...where.sale.profit, lte: maxProfit }
      }
    }

    // Build order by
    let orderBy: Prisma.CardCopyOrderByWithRelationInput = {}
    switch (sortBy) {
      case 'name':
        orderBy = { card: { name: sortOrder } }
        break
      case 'purchaseDate':
        orderBy = { purchase: { purchaseDate: sortOrder } }
        break
      case 'saleDate':
        orderBy = { sale: { saleDate: sortOrder } }
        break
      case 'profit':
        orderBy = { sale: { profit: sortOrder } }
        break
      default:
        orderBy = { [sortBy]: sortOrder }
    }

    const [copies, total] = await Promise.all([
      prisma.cardCopy.findMany({
        where,
        include: {
          card: true,
          location: true,
          purchase: true,
          listing: true,
          sale: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy,
        take: limit,
        skip: offset,
      }),
      prisma.cardCopy.count({ where }),
    ])

    return {
      data: copies,
      total,
      limit,
      offset,
    }
  }

  // Add tags to card copy
  async addTagsToCardCopy(cardCopyId: string, tagIds: string[]) {
    const data = tagIds.map(tagId => ({
      cardCopyId,
      tagId,
    }))

    await prisma.cardCopyTag.createMany({
      data,
      skipDuplicates: true,
    })

    return this.getCardCopyById(cardCopyId)
  }

  // Remove tags from card copy
  async removeTagsFromCardCopy(cardCopyId: string, tagIds: string[]) {
    await prisma.cardCopyTag.deleteMany({
      where: {
        cardCopyId,
        tagId: { in: tagIds },
      },
    })

    return this.getCardCopyById(cardCopyId)
  }

  // Bulk update status
  async bulkUpdateStatus(cardCopyIds: string[], status: CardCopyStatus) {
    return prisma.cardCopy.updateMany({
      where: { id: { in: cardCopyIds } },
      data: { status },
    })
  }

  // Bulk move to location
  async bulkMoveToLocation(cardCopyIds: string[], locationId: string) {
    return prisma.cardCopy.updateMany({
      where: { id: { in: cardCopyIds } },
      data: { locationId },
    })
  }

  // Bulk add tags
  async bulkAddTags(cardCopyIds: string[], tagIds: string[]) {
    const data: { cardCopyId: string; tagId: string }[] = []

    for (const cardCopyId of cardCopyIds) {
      for (const tagId of tagIds) {
        data.push({ cardCopyId, tagId })
      }
    }

    await prisma.cardCopyTag.createMany({
      data,
      skipDuplicates: true,
    })

    return { success: true }
  }
}

export const cardsService = new CardsService()
