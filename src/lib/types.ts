import { z } from 'zod'
import {
  GameType,
  Condition,
  GradingCompany,
  CardCopyStatus,
  Platform,
  ListingStatus
} from '@prisma/client'

// Validation Schemas

export const CreateCardSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  game: z.nativeEnum(GameType),
  set: z.string().optional(),
  setNumber: z.string().optional(),
  variant: z.string().optional(),
  rarity: z.string().optional(),
  releaseYear: z.number().int().min(1900).max(2100).optional(),
  description: z.string().optional(),
})

export const CreateCardCopySchema = z.object({
  cardId: z.string().min(1),
  condition: z.nativeEnum(Condition),
  isGraded: z.boolean().default(false),
  gradingCompany: z.nativeEnum(GradingCompany).optional(),
  grade: z.number().min(1).max(10).optional(),
  locationId: z.string().optional(),
  notes: z.string().optional(),
  internalSKU: z.string().optional(),
  acquiredAt: z.string().or(z.date()).optional(),
})

export const CreatePurchaseSchema = z.object({
  cardCopyId: z.string().min(1),
  purchasePrice: z.number().min(0),
  purchaseDate: z.string().or(z.date()),
  seller: z.string().optional(),
  platform: z.string().optional(),
  invoiceNumber: z.string().optional(),
  shippingCost: z.number().min(0).default(0),
  customsCost: z.number().min(0).default(0),
  otherCosts: z.number().min(0).default(0),
  notes: z.string().optional(),
})

export const CreateListingSchema = z.object({
  cardCopyId: z.string().min(1),
  platform: z.nativeEnum(Platform),
  externalId: z.string().optional(),
  url: z.string().url().optional(),
  title: z.string().min(1),
  listPrice: z.number().min(0),
  status: z.nativeEnum(ListingStatus).default(ListingStatus.DRAFT),
  listedAt: z.string().or(z.date()).optional(),
  notes: z.string().optional(),
})

export const CreateSaleSchema = z.object({
  cardCopyId: z.string().min(1),
  listingId: z.string().optional(),
  salePrice: z.number().min(0),
  saleDate: z.string().or(z.date()),
  platformFees: z.number().min(0).default(0),
  paymentFees: z.number().min(0).default(0),
  shippingCost: z.number().min(0).default(0),
  otherCosts: z.number().min(0).default(0),
  buyer: z.string().optional(),
  notes: z.string().optional(),
})

export const SearchCardsSchema = z.object({
  query: z.string().optional(),
  game: z.nativeEnum(GameType).optional(),
  set: z.string().optional(),
  status: z.nativeEnum(CardCopyStatus).optional(),
  condition: z.nativeEnum(Condition).optional(),
  isGraded: z.boolean().optional(),
  locationId: z.string().optional(),
  tags: z.array(z.string()).optional(),
  minValue: z.number().optional(),
  maxValue: z.number().optional(),
  minProfit: z.number().optional(),
  maxProfit: z.number().optional(),
  sortBy: z.enum(['name', 'value', 'profit', 'purchaseDate', 'saleDate', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
})

// DTOs
export type CreateCardDTO = z.infer<typeof CreateCardSchema>
export type CreateCardCopyDTO = z.infer<typeof CreateCardCopySchema>
export type CreatePurchaseDTO = z.infer<typeof CreatePurchaseSchema>
export type CreateListingDTO = z.infer<typeof CreateListingSchema>
export type CreateSaleDTO = z.infer<typeof CreateSaleSchema>
export type SearchCardsDTO = z.infer<typeof SearchCardsSchema>

// Helper types
export interface CardWithDetails {
  id: string
  name: string
  game: GameType
  set?: string | null
  setNumber?: string | null
  variant?: string | null
  rarity?: string | null
  copies: CardCopyWithRelations[]
}

export interface CardCopyWithRelations {
  id: string
  condition: Condition
  isGraded: boolean
  gradingCompany?: GradingCompany | null
  grade?: number | null
  status: CardCopyStatus
  notes?: string | null
  card: {
    id: string
    name: string
    game: GameType
    set?: string | null
    setNumber?: string | null
  }
  location?: {
    id: string
    name: string
  } | null
  purchase?: {
    purchasePrice: number
    totalCost: number
    purchaseDate: Date
  } | null
  listing?: {
    id: string
    platform: Platform
    listPrice: number
    status: ListingStatus
  } | null
  sale?: {
    salePrice: number
    netProceeds: number
    profit: number
    roi?: number | null
    saleDate: Date
  } | null
  tags: {
    tag: {
      id: string
      name: string
      color?: string | null
    }
  }[]
}

// Analytics types
export interface DashboardStats {
  totalValue: number
  totalInvested: number
  realizedProfit: number
  unrealizedPnL: number
  ownedCount: number
  listedCount: number
  soldCount: number
  monthlySales: {
    month: string
    sales: number
    profit: number
  }[]
  topWinners: {
    cardCopyId: string
    cardName: string
    profit: number
    roi: number
  }[]
  topLosers: {
    cardCopyId: string
    cardName: string
    profit: number
    roi: number
  }[]
}
