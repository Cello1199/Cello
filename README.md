# 💳 Card Collection Manager

Ein privates Kartenverwaltungssystem für Sammelkarten (Pokémon, Yu-Gi-Oh!, One Piece, Sportkarten). Verwalte deine Sammlung, tracke eBay-Verkäufe und behalte Profit & ROI im Blick.

## ✨ Features

### MVP (Current)
- ✅ **Inventar Management**: Karten erfassen, Bilder, Zustand, Kaufdaten, Lagerort, Tags, Notizen
- ✅ **Listings & Sales Tracking**: eBay-Listings verknüpfen, Status tracken, Gebühren/Versand, Gewinn
- ✅ **Dashboard**: Gesamtwert, investiert, realisierter Gewinn, unrealized P/L, Top-Gewinne/Flops, Trends
- ✅ **Suche/Filter**: Schnelle Suche, viele Filter, Sortierung, Bulk-Aktionen
- ✅ **Auth**: Simple Credentials-basierte Authentifizierung
- ✅ **Responsive UI**: Modern, Dark Mode
- ✅ **CSV Export**: Sammlung und Sales exportieren

### Geplant (Nice-to-have)
- 🔜 eBay API Integration (automatischer Listing/Sales Import)
- 🔜 Preisabfrage über externe APIs (TCGPlayer/Cardmarket)
- 🔜 Watchlist + Alerts
- 🔜 CSV Import
- 🔜 Barcode/QR Scan
- 🔜 Mehrere Plattformen (Cardmarket, Kleinanzeigen)

## 🏗️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Auth**: NextAuth.js (Credentials Provider)
- **Charts**: Recharts
- **UI Components**: Custom components with Tailwind + shadcn/ui pattern

## 📁 Projektstruktur

```
.
├── prisma/
│   ├── schema.prisma          # Datenbank Schema
│   └── seed.ts                # Seed-Daten (Demo-User + Sample-Karten)
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API Routes
│   │   │   ├── auth/          # NextAuth
│   │   │   ├── cards/         # Card CRUD
│   │   │   ├── copies/        # CardCopy CRUD
│   │   │   ├── listings/      # Listings API
│   │   │   ├── sales/         # Sales API
│   │   │   └── analytics/     # Dashboard Stats
│   │   ├── dashboard/         # Dashboard Page
│   │   ├── collection/        # Collection Page (Grid/List View)
│   │   ├── listings/          # Listings Page
│   │   ├── sales/             # Sales Page
│   │   ├── settings/          # Settings Page
│   │   ├── login/             # Login Page
│   │   ├── layout.tsx         # Root Layout
│   │   └── globals.css        # Global Styles
│   ├── components/
│   │   ├── ui/                # Base UI Components (Button, Card, Input, Badge)
│   │   ├── layout/            # Layout Components (Navbar)
│   │   └── cards/             # Card-specific Components (ProfitBadge, StatusBadge)
│   ├── lib/
│   │   ├── prisma.ts          # Prisma Client
│   │   ├── types.ts           # TypeScript Types & Zod Schemas
│   │   ├── utils.ts           # Utility Functions (formatCurrency, calculateROI, etc.)
│   │   └── csv.ts             # CSV Import/Export
│   ├── services/              # Business Logic Layer
│   │   ├── cards.service.ts   # Card & CardCopy Logic
│   │   ├── purchases.service.ts
│   │   ├── listings.service.ts
│   │   ├── sales.service.ts
│   │   ├── analytics.service.ts
│   │   └── ebay/
│   │       ├── ebay-adapter.interface.ts  # eBay Integration Interface
│   │       ├── stub-ebay-adapter.ts       # Manual Fallback
│   │       └── ebay.service.ts            # eBay Service Orchestrator
│   └── middleware.ts          # Auth Middleware
├── .env.example               # Env Variables Template
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 🚀 Startanleitung

### 1. Prerequisites

- Node.js 18+ und pnpm (oder npm/yarn)
- PostgreSQL Datenbank

### 2. Installation

```bash
# Dependencies installieren
pnpm install

# oder
npm install
```

### 3. Datenbank Setup

```bash
# 1. .env Datei erstellen
cp .env.example .env

# 2. .env bearbeiten und DATABASE_URL eintragen
# Beispiel: DATABASE_URL="postgresql://user:password@localhost:5432/card_collection?schema=public"

# 3. Prisma Client generieren
pnpm db:generate

# 4. Datenbank Schema pushen
pnpm db:push

# 5. Seed-Daten einfügen (erstellt Demo-User + Sample-Karten)
pnpm db:seed
```

**Demo Login nach dem Seeden:**
- Email: `admin@example.com`
- Password: `password123`

### 4. App starten

```bash
pnpm dev
```

App läuft auf: http://localhost:3000

### 5. Workflow: Erste Karte erfassen

1. Login mit Demo-Credentials
2. Gehe zu **Collection** → **Add Card**
3. Erstelle eine neue Karte (Card Katalog-Eintrag)
4. Erstelle ein CardCopy (dein physisches Exemplar)
5. Optional: Purchase-Daten hinzufügen
6. Optional: Listing erstellen (eBay URL manuell eintragen)
7. Optional: Sale erfassen (Verkaufspreis, Gebühren) → Dashboard aktualisiert automatisch

## 📊 Datenmodell (Überblick)

### Wichtige Konzepte

- **Card** (Katalog): Meta-Informationen zur Karte (Name, Set, Nummer, Variant)
- **CardCopy**: Deine konkrete Kopie der Karte (Zustand, graded/raw, Status, Lagerort)
- **Purchase**: Kaufdetails für eine CardCopy
- **Listing**: eBay/Plattform-Listing (Status, Preis, URL)
- **Sale**: Verkauf mit Gebühren, Profit, ROI
- **PriceSnapshot**: Historische Preisdaten (für zukünftige Charts)

### Status-Logik (CardCopy)

- **OWNED**: Im Besitz, nicht gelistet
- **LISTED**: Aktiv gelistet auf Plattform
- **SOLD**: Verkauft

Status wird automatisch aktualisiert:
- Listing erstellen → LISTED
- Sale erstellen → SOLD
- Listing löschen → OWNED

### Berechnungen

```typescript
// Profit
profit = netProceeds - purchase.totalCost

// Net Proceeds
netProceeds = salePrice - platformFees - paymentFees - shippingCost - otherCosts

// ROI
roi = (netProceeds - purchase.totalCost) / purchase.totalCost

// Total Cost
totalCost = purchasePrice + shippingCost + customsCost + otherCosts
```

## 🔌 eBay Integration

### Manuelle Nutzung (Standard)

Ohne eBay API Credentials:
1. Erstelle Listing manuell in der App
2. Trage eBay URL + Item ID ein
3. Markiere als verkauft und erfasse Sale-Daten manuell

### API Integration (Optional)

Setze in `.env`:
```
EBAY_APP_ID=your_app_id
EBAY_CERT_ID=your_cert_id
EBAY_DEV_ID=your_dev_id
```

**Hinweis**: Die echte eBay API Integration ist noch nicht implementiert. Das Datenmodell ist aber vorbereitet, sodass du später einen `RealEbayAdapter` implementieren kannst, der das `IEbayAdapter` Interface erfüllt.

## 📦 Verfügbare Scripts

```bash
# Development
pnpm dev              # Startet Next.js Dev Server

# Build & Production
pnpm build            # Production Build
pnpm start            # Startet Production Server

# Database
pnpm db:generate      # Generiert Prisma Client
pnpm db:push          # Pusht Schema zu DB (ohne Migrationen)
pnpm db:migrate       # Erstellt & führt Migration aus
pnpm db:seed          # Fügt Seed-Daten ein
pnpm db:studio        # Öffnet Prisma Studio (DB GUI)

# Linting
pnpm lint             # ESLint
```

## 🎨 UI Features

### Dark Mode
Toggle über Icon in der Navbar (oben rechts).

### Collection Views
- **Grid View**: Karten als Cards
- **List View**: Tabellenansicht mit mehr Details

### Dashboard
- KPI Cards: Gesamtwert, Investiert, Realisierter Gewinn, Unrealized P/L
- Charts: Monatliche Sales & Profit Trends
- Top Performers & Flops Listen

### Search & Filter
- Volltextsuche (Name, Set, Number, Tags)
- Filter: Spiel, Status, Condition, Graded/Raw, Location, Tags
- Sortierung: Name, Wert, Profit, Kaufdatum, Verkaufsdatum

### Bulk Actions (geplant)
- Status ändern (mehrere Karten)
- Tags hinzufügen
- Location ändern

## 🔐 Security & Auth

- **Auth**: NextAuth.js mit Credentials Provider
- **Session**: JWT-basiert
- **Protected Routes**: Middleware schützt alle Hauptseiten
- **Password**: Bcrypt-gehasht in DB

**Wichtig**: Für Production:
- Ändere `NEXTAUTH_SECRET` in `.env`
- Implementiere User-Registration (aktuell nur Seed-User)
- Optional: Passkey/WebAuthn für moderne Auth

## 📝 API Endpoints (Überblick)

### Cards
- `GET /api/cards` - Search & Filter Cards
- `POST /api/cards` - Create Card
- `GET /api/cards/[id]` - Get Card by ID
- `PATCH /api/cards/[id]` - Update Card
- `DELETE /api/cards/[id]` - Delete Card

### Card Copies
- `POST /api/copies` - Create CardCopy
- `GET /api/copies/[id]` - Get CardCopy
- `PATCH /api/copies/[id]` - Update CardCopy
- `DELETE /api/copies/[id]` - Delete CardCopy

### Listings
- `GET /api/listings` - Get Listings
- `POST /api/listings` - Create Listing

### Sales
- `GET /api/sales` - Get Sales
- `POST /api/sales` - Create Sale

### Analytics
- `GET /api/analytics/dashboard` - Dashboard Stats

## 🐛 Troubleshooting

### Prisma Client Not Generated
```bash
pnpm db:generate
```

### Database Connection Error
- Checke `DATABASE_URL` in `.env`
- PostgreSQL läuft?
- Datenbank existiert?

### Build Errors
```bash
# Clean install
rm -rf node_modules .next
pnpm install
pnpm build
```

## 🛣️ Roadmap

### Phase 1: MVP ✅
- [x] Basic CRUD
- [x] Dashboard
- [x] Auth
- [x] Search/Filter
- [x] CSV Export

### Phase 2: Enhanced Features
- [ ] eBay API Integration (automatischer Sync)
- [ ] Preisabfrage (TCGPlayer, Cardmarket, eBay Sold Comps)
- [ ] CSV Import
- [ ] Watchlist + Alerts
- [ ] Image Upload (aktuell nur URLs)

### Phase 3: Advanced
- [ ] Multi-User Support
- [ ] Barcode/QR Scan (Mobile)
- [ ] Portfolio Tracking (historische Charts)
- [ ] Mehr Plattformen (Cardmarket, Kleinanzeigen, TCGPlayer)

## 📄 Lizenz

Privates Projekt - keine öffentliche Lizenz.

## 🤝 Kontakt

Bei Fragen oder Problemen: Erstelle ein Issue im Repo.

---

**Happy Collecting! 💳✨**
