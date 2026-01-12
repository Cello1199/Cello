import { prisma } from '@/lib/prisma'
import { CreatePurchaseDTO } from '@/lib/types'
import { calculateTotalCost } from '@/lib/utils'

export class PurchasesService {
  // Create purchase
  async createPurchase(data: CreatePurchaseDTO) {
    const totalCost = calculateTotalCost(
      data.purchasePrice,
      data.shippingCost,
      data.customsCost,
      data.otherCosts
    )

    return prisma.purchase.create({
      data: {
        ...data,
        purchaseDate: new Date(data.purchaseDate),
        totalCost,
      },
      include: {
        cardCopy: {
          include: {
            card: true,
          },
        },
      },
    })
  }

  // Get purchase by ID
  async getPurchaseById(id: string) {
    return prisma.purchase.findUnique({
      where: { id },
      include: {
        cardCopy: {
          include: {
            card: true,
          },
        },
      },
    })
  }

  // Get purchase by card copy ID
  async getPurchaseByCardCopyId(cardCopyId: string) {
    return prisma.purchase.findUnique({
      where: { cardCopyId },
      include: {
        cardCopy: {
          include: {
            card: true,
          },
        },
      },
    })
  }

  // Update purchase
  async updatePurchase(id: string, data: Partial<CreatePurchaseDTO>) {
    const purchase = await prisma.purchase.findUnique({ where: { id } })
    if (!purchase) throw new Error('Purchase not found')

    const totalCost = calculateTotalCost(
      data.purchasePrice ?? purchase.purchasePrice,
      data.shippingCost ?? purchase.shippingCost,
      data.customsCost ?? purchase.customsCost,
      data.otherCosts ?? purchase.otherCosts
    )

    return prisma.purchase.update({
      where: { id },
      data: {
        ...data,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
        totalCost,
      },
      include: {
        cardCopy: {
          include: {
            card: true,
          },
        },
      },
    })
  }

  // Delete purchase
  async deletePurchase(id: string) {
    return prisma.purchase.delete({
      where: { id },
    })
  }

  // Get all purchases with filters
  async getPurchases(params: {
    startDate?: Date
    endDate?: Date
    minAmount?: number
    maxAmount?: number
    seller?: string
    limit?: number
    offset?: number
  }) {
    const { startDate, endDate, minAmount, maxAmount, seller, limit = 50, offset = 0 } = params

    const where: any = {}

    if (startDate) where.purchaseDate = { gte: startDate }
    if (endDate) where.purchaseDate = { ...where.purchaseDate, lte: endDate }
    if (minAmount !== undefined) where.totalCost = { gte: minAmount }
    if (maxAmount !== undefined) where.totalCost = { ...where.totalCost, lte: maxAmount }
    if (seller) where.seller = { contains: seller, mode: 'insensitive' }

    const [purchases, total] = await Promise.all([
      prisma.purchase.findMany({
        where,
        include: {
          cardCopy: {
            include: {
              card: true,
            },
          },
        },
        orderBy: { purchaseDate: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.purchase.count({ where }),
    ])

    return {
      data: purchases,
      total,
      limit,
      offset,
    }
  }
}

export const purchasesService = new PurchasesService()
