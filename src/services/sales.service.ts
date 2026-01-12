import { prisma } from '@/lib/prisma'
import { CreateSaleDTO } from '@/lib/types'
import { calculateNetProceeds, calculateProfit, calculateROI } from '@/lib/utils'
import { CardCopyStatus, ListingStatus } from '@prisma/client'

export class SalesService {
  // Create sale
  async createSale(data: CreateSaleDTO) {
    // Calculate net proceeds
    const netProceeds = calculateNetProceeds(
      data.salePrice,
      data.platformFees,
      data.paymentFees,
      data.shippingCost,
      data.otherCosts
    )

    // Get purchase to calculate profit and ROI
    const purchase = await prisma.purchase.findUnique({
      where: { cardCopyId: data.cardCopyId },
    })

    let profit = 0
    let roi: number | undefined

    if (purchase) {
      profit = calculateProfit(netProceeds, purchase.totalCost)
      roi = calculateROI(netProceeds, purchase.totalCost)
    }

    // Create sale in transaction
    return prisma.$transaction(async (tx) => {
      // Create sale
      const sale = await tx.sale.create({
        data: {
          ...data,
          saleDate: new Date(data.saleDate),
          netProceeds,
          profit,
          roi,
        },
        include: {
          cardCopy: {
            include: {
              card: true,
              purchase: true,
            },
          },
          listing: true,
        },
      })

      // Update card copy status to SOLD
      await tx.cardCopy.update({
        where: { id: data.cardCopyId },
        data: { status: CardCopyStatus.SOLD },
      })

      // Update listing status if exists
      if (data.listingId) {
        await tx.listing.update({
          where: { id: data.listingId },
          data: {
            status: ListingStatus.SOLD,
            endedAt: new Date(data.saleDate),
          },
        })
      }

      // Create audit log
      await tx.auditLog.create({
        data: {
          cardCopyId: data.cardCopyId,
          action: 'SALE_CREATED',
          newValue: JSON.stringify({
            salePrice: data.salePrice,
            profit,
            roi,
          }),
        },
      })

      return sale
    })
  }

  // Get sale by ID
  async getSaleById(id: string) {
    return prisma.sale.findUnique({
      where: { id },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
        listing: true,
      },
    })
  }

  // Get sale by card copy ID
  async getSaleByCardCopyId(cardCopyId: string) {
    return prisma.sale.findUnique({
      where: { cardCopyId },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
        listing: true,
      },
    })
  }

  // Update sale
  async updateSale(id: string, data: Partial<CreateSaleDTO>) {
    const sale = await prisma.sale.findUnique({
      where: { id },
      include: {
        cardCopy: {
          include: {
            purchase: true,
          },
        },
      },
    })

    if (!sale) throw new Error('Sale not found')

    // Recalculate financials
    const netProceeds = calculateNetProceeds(
      data.salePrice ?? sale.salePrice,
      data.platformFees ?? sale.platformFees,
      data.paymentFees ?? sale.paymentFees,
      data.shippingCost ?? sale.shippingCost,
      data.otherCosts ?? sale.otherCosts
    )

    let profit = 0
    let roi: number | undefined

    if (sale.cardCopy.purchase) {
      profit = calculateProfit(netProceeds, sale.cardCopy.purchase.totalCost)
      roi = calculateROI(netProceeds, sale.cardCopy.purchase.totalCost)
    }

    return prisma.sale.update({
      where: { id },
      data: {
        ...data,
        saleDate: data.saleDate ? new Date(data.saleDate) : undefined,
        netProceeds,
        profit,
        roi,
      },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
        listing: true,
      },
    })
  }

  // Delete sale
  async deleteSale(id: string) {
    const sale = await prisma.sale.findUnique({ where: { id } })
    if (!sale) throw new Error('Sale not found')

    return prisma.$transaction(async (tx) => {
      // Delete sale
      await tx.sale.delete({ where: { id } })

      // Update card copy status back to LISTED or OWNED
      const listing = await tx.listing.findUnique({
        where: { cardCopyId: sale.cardCopyId },
      })

      await tx.cardCopy.update({
        where: { id: sale.cardCopyId },
        data: {
          status: listing ? CardCopyStatus.LISTED : CardCopyStatus.OWNED,
        },
      })

      // Update listing status if exists
      if (sale.listingId) {
        await tx.listing.update({
          where: { id: sale.listingId },
          data: {
            status: ListingStatus.ACTIVE,
            endedAt: null,
          },
        })
      }

      return { success: true }
    })
  }

  // Get all sales with filters
  async getSales(params: {
    startDate?: Date
    endDate?: Date
    minProfit?: number
    maxProfit?: number
    minROI?: number
    maxROI?: number
    limit?: number
    offset?: number
  }) {
    const {
      startDate,
      endDate,
      minProfit,
      maxProfit,
      minROI,
      maxROI,
      limit = 50,
      offset = 0,
    } = params

    const where: any = {}

    if (startDate) where.saleDate = { gte: startDate }
    if (endDate) where.saleDate = { ...where.saleDate, lte: endDate }
    if (minProfit !== undefined) where.profit = { gte: minProfit }
    if (maxProfit !== undefined) where.profit = { ...where.profit, lte: maxProfit }
    if (minROI !== undefined) where.roi = { gte: minROI }
    if (maxROI !== undefined) where.roi = { ...where.roi, lte: maxROI }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          cardCopy: {
            include: {
              card: true,
              purchase: true,
            },
          },
          listing: true,
        },
        orderBy: { saleDate: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.sale.count({ where }),
    ])

    return {
      data: sales,
      total,
      limit,
      offset,
    }
  }

  // Get sales summary
  async getSalesSummary(startDate?: Date, endDate?: Date) {
    const where: any = {}
    if (startDate) where.saleDate = { gte: startDate }
    if (endDate) where.saleDate = { ...where.saleDate, lte: endDate }

    const sales = await prisma.sale.findMany({
      where,
      select: {
        salePrice: true,
        netProceeds: true,
        profit: true,
        roi: true,
      },
    })

    const totalSales = sales.length
    const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0)
    const totalNetProceeds = sales.reduce((sum, s) => sum + s.netProceeds, 0)
    const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0)
    const avgROI = sales.length > 0
      ? sales.reduce((sum, s) => sum + (s.roi || 0), 0) / sales.length
      : 0

    return {
      totalSales,
      totalRevenue,
      totalNetProceeds,
      totalProfit,
      avgROI,
    }
  }
}

export const salesService = new SalesService()
