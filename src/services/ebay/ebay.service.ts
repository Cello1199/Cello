import { IEbayAdapter } from './ebay-adapter.interface'
import { stubEbayAdapter } from './stub-ebay-adapter'
import { prisma } from '@/lib/prisma'
import { Platform, ListingStatus, CardCopyStatus } from '@prisma/client'

/**
 * eBay Service - Orchestrates eBay integration
 *
 * This service uses the appropriate adapter based on configuration:
 * - StubEbayAdapter: When no API keys are configured (manual workflow)
 * - RealEbayAdapter: When API keys are present (automatic sync) - TODO: Implement
 *
 * The service provides a unified interface regardless of the adapter used.
 */
export class EbayService {
  private adapter: IEbayAdapter

  constructor() {
    // Check if eBay credentials are configured
    const isConfigured = this.checkConfiguration()

    if (isConfigured) {
      // TODO: Initialize RealEbayAdapter when implemented
      console.log('⚠️ eBay API configured but RealEbayAdapter not yet implemented. Using stub.')
      this.adapter = stubEbayAdapter
    } else {
      this.adapter = stubEbayAdapter
    }
  }

  private checkConfiguration(): boolean {
    // Check if eBay API credentials are present in env
    return !!(
      process.env.EBAY_APP_ID &&
      process.env.EBAY_CERT_ID &&
      process.env.EBAY_DEV_ID
    )
  }

  isConfigured(): boolean {
    return this.adapter.isConfigured()
  }

  // Sync eBay listings to local database
  async syncListings() {
    const result = await this.adapter.syncListings()

    if (result.errors.length > 0) {
      console.error('eBay sync errors:', result.errors)
    }

    return result
  }

  // Sync eBay sales to local database
  async syncSales() {
    const result = await this.adapter.syncSales()

    if (result.errors.length > 0) {
      console.error('eBay sync errors:', result.errors)
    }

    return result
  }

  // Get sync status
  async getSyncStatus() {
    const isConfigured = this.isConfigured()

    if (!isConfigured) {
      return {
        configured: false,
        lastSync: null,
        message: 'eBay API not configured. Using manual entry mode.',
      }
    }

    // TODO: Track last sync time in database
    return {
      configured: true,
      lastSync: null, // TODO: Get from database
      message: 'eBay API configured. Ready to sync.',
    }
  }

  // Manually link an eBay listing URL to a card copy
  async linkEbayListing(cardCopyId: string, ebayUrl: string, externalId?: string) {
    // Extract eBay item ID from URL if not provided
    let itemId = externalId

    if (!itemId && ebayUrl) {
      const match = ebayUrl.match(/\/itm\/(\d+)/)
      if (match) {
        itemId = match[1]
      }
    }

    // Get card copy details
    const cardCopy = await prisma.cardCopy.findUnique({
      where: { id: cardCopyId },
      include: { card: true },
    })

    if (!cardCopy) {
      throw new Error('Card copy not found')
    }

    // Create or update listing
    const listing = await prisma.listing.upsert({
      where: { cardCopyId },
      create: {
        cardCopyId,
        platform: Platform.EBAY,
        externalId: itemId,
        url: ebayUrl,
        title: `${cardCopy.card.name} - eBay Listing`,
        listPrice: 0, // User will update manually
        status: ListingStatus.ACTIVE,
        listedAt: new Date(),
      },
      update: {
        externalId: itemId,
        url: ebayUrl,
      },
    })

    // Update card copy status
    await prisma.cardCopy.update({
      where: { id: cardCopyId },
      data: { status: CardCopyStatus.LISTED },
    })

    return listing
  }

  // Get eBay-specific statistics
  async getEbayStats() {
    const ebayListings = await prisma.listing.count({
      where: { platform: Platform.EBAY },
    })

    const activeEbayListings = await prisma.listing.count({
      where: {
        platform: Platform.EBAY,
        status: ListingStatus.ACTIVE,
      },
    })

    const soldEbayListings = await prisma.listing.count({
      where: {
        platform: Platform.EBAY,
        status: ListingStatus.SOLD,
      },
    })

    const ebaySales = await prisma.sale.findMany({
      where: {
        listing: {
          platform: Platform.EBAY,
        },
      },
      select: {
        salePrice: true,
        profit: true,
      },
    })

    const totalEbayRevenue = ebaySales.reduce((sum, s) => sum + s.salePrice, 0)
    const totalEbayProfit = ebaySales.reduce((sum, s) => sum + s.profit, 0)

    return {
      totalListings: ebayListings,
      activeListings: activeEbayListings,
      soldListings: soldEbayListings,
      totalSales: ebaySales.length,
      totalRevenue: totalEbayRevenue,
      totalProfit: totalEbayProfit,
    }
  }
}

export const ebayService = new EbayService()
