# 🏗️ Architecture Documentation

## Überblick

Card Collection Manager folgt einer **Service Layer Architecture** mit klarer Trennung zwischen:
1. **Presentation Layer** (React Components, Pages)
2. **API Layer** (Next.js API Routes)
3. **Service Layer** (Business Logic)
4. **Data Access Layer** (Prisma ORM)

## Layer Breakdown

### 1. Presentation Layer (`src/app/` & `src/components/`)

**Verantwortung**: UI Rendering, User Interactions, Client-side State

**Struktur**:
```
app/
  ├── dashboard/          # Dashboard mit KPIs & Charts
  ├── collection/         # Collection Grid/List View
  ├── listings/           # Listings Management
  ├── sales/              # Sales History
  ├── settings/           # App Settings
  └── login/              # Auth

components/
  ├── ui/                 # Basis UI Components (Button, Card, Input)
  ├── layout/             # Layout Components (Navbar)
  └── cards/              # Domain-specific Components (ProfitBadge, StatusBadge)
```

**Best Practices**:
- Server Components wo möglich (Next.js 14)
- Client Components nur bei Interaktivität (`'use client'`)
- Keine Business Logic in Components
- API Calls über fetch zu `/api/*`

### 2. API Layer (`src/app/api/`)

**Verantwortung**: HTTP Request Handling, Validation, Orchestration

**Struktur**:
```
api/
  ├── auth/[...nextauth]/    # NextAuth Routes
  ├── cards/                 # Card CRUD
  ├── copies/                # CardCopy CRUD
  ├── listings/              # Listings CRUD
  ├── sales/                 # Sales CRUD
  └── analytics/             # Dashboard Stats
```

**Pattern**:
```typescript
// API Route Handler
export async function GET(request: NextRequest) {
  try {
    // 1. Parse & validate query params (Zod)
    const params = SearchCardsSchema.parse(...)

    // 2. Call Service Layer
    const result = await cardsService.searchCards(params)

    // 3. Return JSON
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
```

**Best Practices**:
- Validiere Input mit Zod Schemas
- Keine Datenbankzugriffe direkt → nutze Services
- HTTP-spezifische Logik nur hier (Status Codes, Headers)
- Error Handling mit try/catch

### 3. Service Layer (`src/services/`)

**Verantwortung**: Business Logic, Transaktionen, Data Aggregation

**Services**:
```
services/
  ├── cards.service.ts           # Card & CardCopy Logic
  ├── purchases.service.ts       # Purchase CRUD
  ├── listings.service.ts        # Listings CRUD & Status Updates
  ├── sales.service.ts           # Sales CRUD & Profit Calculation
  ├── analytics.service.ts       # Dashboard Stats Aggregation
  └── ebay/
      ├── ebay-adapter.interface.ts   # Interface für eBay Integration
      ├── stub-ebay-adapter.ts        # Manual Fallback
      └── ebay.service.ts             # Orchestrator
```

**Pattern**:
```typescript
export class CardsService {
  async createCardCopy(data: CreateCardCopyDTO) {
    // Business Logic
    return prisma.cardCopy.create({
      data: { ...data },
      include: { card: true, purchase: true }
    })
  }

  async updateCardCopyStatus(id: string, status: CardCopyStatus) {
    // Transaction with Audit Log
    return prisma.$transaction(async (tx) => {
      await tx.auditLog.create(...)
      return tx.cardCopy.update(...)
    })
  }
}
```

**Best Practices**:
- Ein Service pro Domain (Cards, Sales, etc.)
- Exportiere Singleton-Instanz (`export const cardsService = new CardsService()`)
- Nutze Prisma Transactions für atomare Operationen
- Berechne Financials hier (Profit, ROI)
- Keine HTTP-Logik (NextResponse, etc.)

### 4. Data Access Layer (Prisma)

**Verantwortung**: Database Queries, Schema Migrations

**Prisma Client** (`src/lib/prisma.ts`):
```typescript
export const prisma = new PrismaClient()
```

**Schema** (`prisma/schema.prisma`):
- Definiert alle Models (Card, CardCopy, Purchase, Listing, Sale, etc.)
- Definiert Relationen, Indices, Constraints

**Best Practices**:
- Nutze `include` für Relationen (vermeidet N+1 Queries)
- Nutze Indices für häufige Queries (search, status, game)
- Nutze Transactions für atomare Operationen

## Datenfluss (Request → Response)

```
User Interaction
    ↓
[React Component]
    ↓ (fetch)
[API Route Handler]
    ↓ (validates input)
    ↓
[Service Layer]
    ↓ (business logic)
    ↓
[Prisma Client]
    ↓ (SQL query)
[PostgreSQL Database]
    ↓ (result)
[Prisma Client]
    ↓ (transforms data)
[Service Layer]
    ↓ (returns DTO)
[API Route Handler]
    ↓ (JSON response)
[React Component]
    ↓ (setState)
User sees updated UI
```

## Wichtige Design Patterns

### 1. DTO Pattern (Data Transfer Objects)

Nutze Zod Schemas für Type-Safe Validation:

```typescript
// src/lib/types.ts
export const CreateCardCopySchema = z.object({
  cardId: z.string().min(1),
  condition: z.nativeEnum(Condition),
  isGraded: z.boolean().default(false),
  ...
})

export type CreateCardCopyDTO = z.infer<typeof CreateCardCopySchema>
```

**Vorteil**: Runtime Validation + TypeScript Types in einem.

### 2. Service Layer Pattern

```typescript
// src/services/cards.service.ts
class CardsService {
  async createCard(data: CreateCardDTO) { ... }
  async getCardById(id: string) { ... }
  async searchCards(params: SearchCardsDTO) { ... }
}

export const cardsService = new CardsService()
```

**Vorteil**: Business Logic isoliert, testbar, wiederverwendbar.

### 3. Adapter Pattern (eBay Integration)

```typescript
// src/services/ebay/ebay-adapter.interface.ts
interface IEbayAdapter {
  isConfigured(): boolean
  fetchListings(): Promise<EbayListing[]>
  syncSales(): Promise<SyncResult>
}

// Implementierungen:
// - StubEbayAdapter (Manual)
// - RealEbayAdapter (API) - TODO
```

**Vorteil**: Austauschbare Implementierung, testbar, erweiterbar.

### 4. Repository Pattern (implizit via Services)

Services fungieren als Repositories:
- `cardsService` = Card Repository
- `salesService` = Sales Repository

**Vorteil**: Abstraktion über Datenzugriff.

## Kalkulationslogik (Financials)

### Sale Creation Flow

```typescript
// src/services/sales.service.ts
async createSale(data: CreateSaleDTO) {
  // 1. Calculate net proceeds
  const netProceeds = calculateNetProceeds(
    data.salePrice,
    data.platformFees,
    data.paymentFees,
    data.shippingCost,
    data.otherCosts
  )

  // 2. Get purchase to calculate profit
  const purchase = await prisma.purchase.findUnique({ ... })

  // 3. Calculate profit & ROI
  let profit = 0
  let roi: number | undefined

  if (purchase) {
    profit = calculateProfit(netProceeds, purchase.totalCost)
    roi = calculateROI(netProceeds, purchase.totalCost)
  }

  // 4. Create sale in transaction
  return prisma.$transaction(async (tx) => {
    const sale = await tx.sale.create({ data: { netProceeds, profit, roi } })
    await tx.cardCopy.update({ status: CardCopyStatus.SOLD })
    await tx.listing.update({ status: ListingStatus.SOLD })
    await tx.auditLog.create({ action: 'SALE_CREATED' })
    return sale
  })
}
```

**Formeln** (in `src/lib/utils.ts`):

```typescript
export function calculateNetProceeds(
  salePrice: number,
  platformFees: number,
  paymentFees: number,
  shippingCost: number,
  otherCosts: number
): number {
  return salePrice - platformFees - paymentFees - shippingCost - otherCosts
}

export function calculateProfit(netProceeds: number, totalCost: number): number {
  return netProceeds - totalCost
}

export function calculateROI(netProceeds: number, totalCost: number): number {
  if (totalCost === 0) return 0
  return (netProceeds - totalCost) / totalCost
}
```

## Status-Maschine (CardCopy)

```
     [OWNED]
        ↓ (create listing)
     [LISTED]
        ↓ (create sale)
     [SOLD]

Transitions:
- createListing() → OWNED → LISTED
- createSale() → LISTED → SOLD
- deleteListing() → LISTED → OWNED
- deleteSale() → SOLD → LISTED/OWNED
```

**Implementierung**: Automatisch in Services:
```typescript
// listings.service.ts
await prisma.cardCopy.update({
  where: { id: data.cardCopyId },
  data: { status: CardCopyStatus.LISTED }
})
```

## Auth Flow (NextAuth.js)

```
1. User submits login form
2. POST /api/auth/callback/credentials
3. CredentialsProvider.authorize() validates credentials
4. bcrypt.compare(password, passwordHash)
5. If valid: Create JWT session
6. Redirect to /dashboard
7. middleware.ts checks JWT for protected routes
8. Session available via useSession() hook
```

**Security**:
- Passwords: bcrypt hashed
- Sessions: JWT (stateless)
- Protected Routes: middleware.ts

## Analytics Aggregation

Dashboard Stats werden aggregiert in `analytics.service.ts`:

```typescript
async getDashboardStats(): Promise<DashboardStats> {
  // 1. Fetch all card copies with relations
  const cardCopies = await prisma.cardCopy.findMany({ include: { ... } })

  // 2. Calculate aggregates
  const totalInvested = cardCopies
    .filter(c => c.purchase)
    .reduce((sum, c) => sum + c.purchase.totalCost, 0)

  const realizedProfit = cardCopies
    .filter(c => c.status === SOLD && c.sale)
    .reduce((sum, c) => sum + c.sale.profit, 0)

  // 3. Estimate unrealized P/L
  const totalValue = activeCopies.reduce((sum, c) => {
    return sum + (c.listing?.listPrice || c.purchase?.totalCost || 0)
  }, 0)

  const unrealizedPnL = totalValue - investedInActive

  // 4. Monthly sales aggregation
  const monthlySales = await this.getMonthlySales()

  // 5. Top winners/losers
  const topWinners = soldCopies
    .sort((a, b) => b.sale.profit - a.sale.profit)
    .slice(0, 10)

  return { totalValue, totalInvested, realizedProfit, ... }
}
```

## Erweiterbarkeit

### Neue Plattform hinzufügen (z.B. Cardmarket)

1. Enum erweitern:
```typescript
// prisma/schema.prisma
enum Platform {
  EBAY
  CARDMARKET  // ← neu
  ...
}
```

2. Adapter erstellen:
```typescript
// src/services/cardmarket/cardmarket-adapter.ts
export class CardmarketAdapter implements IPlatformAdapter {
  async fetchListings() { ... }
  async syncSales() { ... }
}
```

3. Service integrieren:
```typescript
// src/services/platform.service.ts
const adapters = {
  ebay: ebayAdapter,
  cardmarket: cardmarketAdapter,  // ← neu
}
```

### Neue Analytics hinzufügen

1. Service erweitern:
```typescript
// src/services/analytics.service.ts
async getValueByGame() {
  // Group by game, aggregate invested/value
}
```

2. API Route erstellen:
```typescript
// src/app/api/analytics/by-game/route.ts
export async function GET() {
  const stats = await analyticsService.getValueByGame()
  return NextResponse.json(stats)
}
```

3. Dashboard UI erweitern:
```typescript
// src/app/dashboard/page.tsx
const [gameStats, setGameStats] = useState([])

useEffect(() => {
  fetch('/api/analytics/by-game')
    .then(r => r.json())
    .then(setGameStats)
}, [])
```

## Performance Considerations

### Database Indices

Wichtigste Indices (in `schema.prisma`):
```prisma
model CardCopy {
  ...
  @@index([cardId])
  @@index([status])
  @@index([locationId])
}

model Card {
  ...
  @@index([game])
  @@index([set])
  @@index([name])
}
```

### N+1 Query Prevention

Nutze `include` statt separate Queries:
```typescript
// ❌ Bad: N+1 Queries
const copies = await prisma.cardCopy.findMany()
for (const copy of copies) {
  const card = await prisma.card.findUnique({ where: { id: copy.cardId } })
}

// ✅ Good: Single Query with Join
const copies = await prisma.cardCopy.findMany({
  include: { card: true }
})
```

### Pagination

Alle List-Endpoints unterstützen `limit` & `offset`:
```typescript
const { data, total } = await cardsService.searchCards({
  limit: 50,
  offset: 0
})
```

## Testing Strategy (TODO)

Empfohlene Test-Struktur:

```
tests/
  ├── unit/
  │   ├── services/          # Service Logic Tests
  │   └── lib/               # Utils Tests (calculateROI, etc.)
  ├── integration/
  │   └── api/               # API Route Tests
  └── e2e/
      └── flows/             # User Flow Tests (Playwright)
```

## Deployment

### Production Checklist

- [ ] Set `NEXTAUTH_SECRET` (strong random string)
- [ ] Set `DATABASE_URL` (production PostgreSQL)
- [ ] Run `pnpm build` without errors
- [ ] Run database migrations (`pnpm db:migrate`)
- [ ] Set up environment variables on hosting platform
- [ ] Optional: Set up eBay API credentials

### Recommended Hosting

- **Vercel**: Best Next.js support, easy deploy
- **Railway**: Great for PostgreSQL + Next.js
- **Render**: Alternative with DB + App in one

---

**Architecture Version**: 1.0 (MVP)
