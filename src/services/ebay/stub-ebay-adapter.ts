import { IEbayAdapter, EbayListing, EbaySale, EbayListingFilters } from './ebay-adapter.interface'

/**
 * Stub eBay Adapter - Manual Fallback
 *
 * This adapter is used when eBay API credentials are not configured.
 * It provides a manual workflow where users input listing/sale data themselves.
 *
 * Usage: Users will manually:
 * 1. Create listings in the app and copy the eBay URL
 * 2. Mark listings as sold and enter sale details manually
 *
 * This ensures the data model remains compatible with future API integration.
 */
export class StubEbayAdapter implements IEbayAdapter {
  isConfigured(): boolean {
    // Stub adapter is never "configured" - it's the fallback
    return false
  }

  async fetchListings(filters?: EbayListingFilters): Promise<EbayListing[]> {
    console.log('ℹ️ eBay API not configured. Manual entry required.')
    return []
  }

  async fetchSales(filters?: EbayListingFilters): Promise<EbaySale[]> {
    console.log('ℹ️ eBay API not configured. Manual entry required.')
    return []
  }

  async getListingById(itemId: string): Promise<EbayListing | null> {
    console.log(`ℹ️ eBay API not configured. Cannot fetch listing ${itemId}`)
    return null
  }

  async syncListings(): Promise<{ imported: number; updated: number; errors: string[] }> {
    return {
      imported: 0,
      updated: 0,
      errors: ['eBay API not configured. Please add credentials in settings or use manual entry.'],
    }
  }

  async syncSales(): Promise<{ imported: number; updated: number; errors: string[] }> {
    return {
      imported: 0,
      updated: 0,
      errors: ['eBay API not configured. Please add credentials in settings or use manual entry.'],
    }
  }
}

export const stubEbayAdapter = new StubEbayAdapter()
