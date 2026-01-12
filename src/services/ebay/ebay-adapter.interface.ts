// eBay Adapter Interface
// This defines the contract for eBay integration
// Implementations: StubEbayAdapter (manual) or RealEbayAdapter (API)

export interface EbayListing {
  itemId: string
  title: string
  price: number
  currency: string
  status: 'active' | 'ended' | 'sold'
  listedAt: Date
  endedAt?: Date
  url: string
  imageUrl?: string
}

export interface EbaySale {
  itemId: string
  orderId: string
  salePrice: number
  currency: string
  saleDate: Date
  buyer: {
    username: string
    email?: string
  }
  fees: {
    finalValueFee: number
    paymentProcessingFee: number
  }
  shippingCost: number
}

export interface EbayListingFilters {
  startDate?: Date
  endDate?: Date
  status?: 'active' | 'ended' | 'sold'
  limit?: number
  offset?: number
}

export interface IEbayAdapter {
  // Check if adapter is configured (has API keys)
  isConfigured(): boolean

  // Fetch user's listings from eBay
  fetchListings(filters?: EbayListingFilters): Promise<EbayListing[]>

  // Fetch orders/sales from eBay
  fetchSales(filters?: EbayListingFilters): Promise<EbaySale[]>

  // Get single listing by item ID
  getListingById(itemId: string): Promise<EbayListing | null>

  // Sync listings (import new/update existing)
  syncListings(): Promise<{
    imported: number
    updated: number
    errors: string[]
  }>

  // Sync sales (import new sales)
  syncSales(): Promise<{
    imported: number
    updated: number
    errors: string[]
  }>
}
