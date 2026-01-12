# 🚀 Quickstart Guide - Card Collection Manager

## Voraussetzungen

- **Node.js** 18+ (empfohlen: 20+)
- **pnpm** (oder npm/yarn)
- Optional: **PostgreSQL** (für Production) oder **SQLite** (für lokales Testing)

## Schnellstart (5 Minuten)

### 1. Repository klonen

```bash
git clone https://github.com/Cello1199/Cello.git
cd Cello
git checkout claude/card-collection-manager-w2aI4
```

### 2. Dependencies installieren

```bash
# Mit pnpm (empfohlen)
pnpm install

# ODER mit npm
npm install
```

### 3. Datenbank wählen

**Option A: SQLite (am einfachsten für lokales Testing)**

```bash
# .env erstellen
cp .env.example .env

# In .env ändern:
DATABASE_URL="file:./dev.db"
```

**Option B: PostgreSQL (für Production)**

```bash
# PostgreSQL starten (z.B. mit Docker)
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres

# In .env ändern:
DATABASE_URL="postgresql://postgres:password@localhost:5432/card_collection"
```

### 4. Prisma Schema anpassen (nur bei SQLite)

Wenn du SQLite verwendest, ändere in `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "sqlite"  // statt "postgresql"
  url      = env("DATABASE_URL")
}
```

### 5. Datenbank aufsetzen

```bash
# Prisma Client generieren
npx prisma generate

# Datenbank migrieren/erstellen
npx prisma db push

# Seed-Daten laden (Demo-User + 3 Beispiel-Karten)
npx prisma db seed
```

**Seed-Daten enthalten:**
- 1 User: `admin@example.com` / `password123`
- 3 Sample-Karten (Charizard, Blue-Eyes, Luffy)
- 1 aktives Listing, 1 Sale mit Profit

### 6. Development Server starten

```bash
pnpm dev
# ODER
npm run dev
```

### 7. App im Browser öffnen

```
http://localhost:3000
```

**Login:**
- Email: `admin@example.com`
- Password: `password123`

---

## 🎯 Wichtige URLs

Nach dem Start erreichbar unter:

| URL | Beschreibung |
|-----|--------------|
| http://localhost:3000 | Landing Page (leitet zu /login um) |
| http://localhost:3000/login | Login-Seite |
| http://localhost:3000/dashboard | Dashboard mit Analytics + KPIs |
| http://localhost:3000/collection | Deine Kartensammlung (Grid/List) |
| http://localhost:3000/listings | Aktive + verkaufte Listings |
| http://localhost:3000/sales | Verkaufshistorie mit Profit |
| http://localhost:3000/settings | Einstellungen (eBay, Export) |

---

## 🐛 Troubleshooting

### Problem: "Prisma generate failed"

**Lösung:**
```bash
# Cache löschen
rm -rf node_modules/.prisma
rm -rf node_modules/@prisma

# Neu installieren
pnpm install
npx prisma generate
```

### Problem: "Database connection failed"

**SQLite:**
```bash
# Prüfe .env
cat .env | grep DATABASE_URL
# Sollte sein: file:./dev.db

# Schema pushen
npx prisma db push
```

**PostgreSQL:**
```bash
# Prüfe ob PostgreSQL läuft
docker ps | grep postgres

# Connection String prüfen
psql "postgresql://postgres:password@localhost:5432/postgres" -c "SELECT 1"
```

### Problem: "NextAuth configuration error"

**Lösung:**
```bash
# NEXTAUTH_SECRET muss gesetzt sein
echo 'NEXTAUTH_SECRET="your-secret-here-min-32-chars"' >> .env
```

### Problem: Port 3000 bereits belegt

**Lösung:**
```bash
# Anderen Port verwenden
PORT=3001 pnpm dev
```

---

## 📦 Production Deployment

### Vercel (empfohlen für Next.js)

```bash
# Vercel CLI installieren
npm i -g vercel

# Deployen
vercel

# Environment Variables in Vercel Dashboard setzen:
# - DATABASE_URL (PostgreSQL Connection String)
# - NEXTAUTH_URL (z.B. https://your-app.vercel.app)
# - NEXTAUTH_SECRET (generieren mit: openssl rand -base64 32)
```

### Railway / Render

1. PostgreSQL Datenbank erstellen
2. Environment Variables setzen
3. Build Command: `pnpm install && npx prisma generate && pnpm build`
4. Start Command: `npx prisma db push && pnpm start`

---

## 🔧 Nützliche Commands

```bash
# Prisma Studio öffnen (DB GUI)
npx prisma studio

# Neue Migration erstellen
npx prisma migrate dev --name your_migration_name

# Datenbank resetten (⚠️ löscht alle Daten)
npx prisma migrate reset

# Seed-Daten neu laden
npx prisma db seed

# Production Build
pnpm build
pnpm start
```

---

## 📊 Demo-Workflow

Nach erfolgreichem Start:

1. **Login:** `admin@example.com` / `password123`
2. **Dashboard:** Siehst bereits KPIs (3 Cards, 1 Sale, Profit angezeigt)
3. **Collection:** Grid-Ansicht mit 3 Sample-Karten
   - Charizard PSA 9 (owned, €2.515 investment)
   - Blue-Eyes (listed, €350 asking price)
   - Luffy (sold, €15.85 profit, 56.6% ROI)
4. **Listings:** 1 aktives Listing (Blue-Eyes)
5. **Sales:** 1 verkaufte Karte (Luffy) mit Profit-Details

---

## 🎉 Du bist bereit!

Die App läuft jetzt lokal. Du kannst:
- ✅ Collection verwalten
- ✅ Listings tracken
- ✅ Sales erfassen & Profit berechnen
- ✅ Dashboard Analytics anschauen
- ✅ CSV Export nutzen (Settings)

**Viel Erfolg beim Verwalten deiner Sammlung! 💳✨**
