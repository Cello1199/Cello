import { prisma } from '@/lib/prisma'
import { CreateListingDTO } from '@/lib/types'
import { CardCopyStatus, ListingStatus } from '@prisma/client'

export class ListingsService {
  // Create listing
  async createListing(data: CreateListingDTO) {
    // Update card copy status to LISTED
    await prisma.cardCopy.update({
      where: { id: data.cardCopyId },
      data: { status: CardCopyStatus.LISTED },
    })

    return prisma.listing.create({
      data: {
        ...data,
        listedAt: data.listedAt ? new Date(data.listedAt) : undefined,
      },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
      },
    })
  }

  // Get listing by ID
  async getListingById(id: string) {
    return prisma.listing.findUnique({
      where: { id },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
        sale: true,
      },
    })
  }

  // Get listing by card copy ID
  async getListingByCardCopyId(cardCopyId: string) {
    return prisma.listing.findUnique({
      where: { cardCopyId },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
        sale: true,
      },
    })
  }

  // Update listing
  async updateListing(id: string, data: Partial<CreateListingDTO>) {
    return prisma.listing.update({
      where: { id },
      data: {
        ...data,
        listedAt: data.listedAt ? new Date(data.listedAt) : undefined,
      },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
      },
    })
  }

  // Update listing status
  async updateListingStatus(id: string, status: ListingStatus) {
    const listing = await prisma.listing.update({
      where: { id },
      data: {
        status,
        endedAt: status === ListingStatus.ENDED || status === ListingStatus.SOLD || status === ListingStatus.CANCELLED
          ? new Date()
          : undefined,
      },
      include: {
        cardCopy: true,
      },
    })

    // Update card copy status if needed
    if (status === ListingStatus.CANCELLED) {
      await prisma.cardCopy.update({
        where: { id: listing.cardCopyId },
        data: { status: CardCopyStatus.OWNED },
      })
    }

    return listing
  }

  // Delete listing
  async deleteListing(id: string) {
    const listing = await prisma.listing.findUnique({ where: { id } })
    if (!listing) throw new Error('Listing not found')

    // Update card copy status back to OWNED
    await prisma.cardCopy.update({
      where: { id: listing.cardCopyId },
      data: { status: CardCopyStatus.OWNED },
    })

    return prisma.listing.delete({
      where: { id },
    })
  }

  // Get all listings with filters
  async getListings(params: {
    platform?: string
    status?: ListingStatus
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }) {
    const { platform, status, startDate, endDate, limit = 50, offset = 0 } = params

    const where: any = {}

    if (platform) where.platform = platform
    if (status) where.status = status
    if (startDate) where.listedAt = { gte: startDate }
    if (endDate) where.listedAt = { ...where.listedAt, lte: endDate }

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          cardCopy: {
            include: {
              card: true,
              purchase: true,
            },
          },
          sale: true,
        },
        orderBy: { listedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.listing.count({ where }),
    ])

    return {
      data: listings,
      total,
      limit,
      offset,
    }
  }

  // Get active listings
  async getActiveListings() {
    return prisma.listing.findMany({
      where: { status: ListingStatus.ACTIVE },
      include: {
        cardCopy: {
          include: {
            card: true,
            purchase: true,
          },
        },
      },
      orderBy: { listedAt: 'desc' },
    })
  }
}

export const listingsService = new ListingsService()
