import { PrismaClient, GameType, Condition, CardCopyStatus, Platform, ListingStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create default user
  const passwordHash = await bcrypt.hash('password123', 10)
  const user = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash,
    },
  })
  console.log('✅ User created:', user.email)

  // Create locations
  const binder1 = await prisma.location.create({
    data: {
      name: 'Main Binder',
      type: 'Binder',
      description: 'Primary storage for high-value cards',
    },
  })

  const box1 = await prisma.location.create({
    data: {
      name: 'Storage Box #1',
      type: 'Box',
      description: 'Bulk storage',
    },
  })
  console.log('✅ Locations created')

  // Create tags
  const tagGraded = await prisma.tag.create({
    data: { name: 'Graded', color: '#10b981' },
  })

  const tagVintage = await prisma.tag.create({
    data: { name: 'Vintage', color: '#f59e0b' },
  })

  const tagInvestment = await prisma.tag.create({
    data: { name: 'Investment', color: '#3b82f6' },
  })
  console.log('✅ Tags created')

  // Create sample cards
  const charizard = await prisma.card.create({
    data: {
      name: 'Charizard',
      game: GameType.POKEMON,
      set: 'Base Set',
      setNumber: '4',
      variant: '1st Edition Holo',
      rarity: 'Rare Holo',
      releaseYear: 1999,
      description: 'Iconic Charizard from Base Set',
      searchText: 'Charizard Base Set 4 1st Edition Holo Pokemon',
    },
  })

  const bluEyes = await prisma.card.create({
    data: {
      name: 'Blue-Eyes White Dragon',
      game: GameType.YUGIOH,
      set: 'Legend of Blue Eyes White Dragon',
      setNumber: 'LOB-001',
      variant: '1st Edition',
      rarity: 'Ultra Rare',
      releaseYear: 2002,
      searchText: 'Blue-Eyes White Dragon LOB-001 1st Edition Ultra Rare YuGiOh',
    },
  })

  const luffy = await prisma.card.create({
    data: {
      name: 'Monkey D. Luffy',
      game: GameType.ONE_PIECE,
      set: 'Romance Dawn',
      setNumber: 'OP01-003',
      variant: 'Leader',
      rarity: 'Leader Rare',
      releaseYear: 2022,
      searchText: 'Monkey D. Luffy Romance Dawn OP01-003 Leader One Piece',
    },
  })
  console.log('✅ Cards created')

  // Create card copies with purchases
  const charizardCopy = await prisma.cardCopy.create({
    data: {
      cardId: charizard.id,
      condition: Condition.NEAR_MINT,
      isGraded: true,
      gradingCompany: 'PSA',
      grade: 9.0,
      status: CardCopyStatus.OWNED,
      locationId: binder1.id,
      notes: 'Purchased at auction',
      internalSKU: 'CHAR-001',
      acquiredAt: new Date('2023-06-15'),
      purchase: {
        create: {
          purchasePrice: 2500.0,
          purchaseDate: new Date('2023-06-15'),
          seller: 'eBay Seller',
          platform: 'eBay',
          shippingCost: 15.0,
          totalCost: 2515.0,
        },
      },
      tags: {
        create: [
          { tag: { connect: { id: tagGraded.id } } },
          { tag: { connect: { id: tagVintage.id } } },
          { tag: { connect: { id: tagInvestment.id } } },
        ],
      },
    },
  })

  // Create a listed card
  const bluEyesCopy = await prisma.cardCopy.create({
    data: {
      cardId: bluEyes.id,
      condition: Condition.MINT,
      isGraded: false,
      status: CardCopyStatus.LISTED,
      locationId: binder1.id,
      internalSKU: 'BEWD-001',
      acquiredAt: new Date('2023-08-20'),
      purchase: {
        create: {
          purchasePrice: 180.0,
          purchaseDate: new Date('2023-08-20'),
          seller: 'Local Card Shop',
          totalCost: 180.0,
        },
      },
      listing: {
        create: {
          platform: Platform.EBAY,
          title: 'Blue-Eyes White Dragon LOB-001 1st Edition Mint',
          listPrice: 350.0,
          status: ListingStatus.ACTIVE,
          url: 'https://ebay.com/itm/123456',
          externalId: '123456',
          listedAt: new Date('2024-01-05'),
        },
      },
    },
  })

  // Create a sold card
  const luffyCopy = await prisma.cardCopy.create({
    data: {
      cardId: luffy.id,
      condition: Condition.NEAR_MINT,
      isGraded: false,
      status: CardCopyStatus.SOLD,
      locationId: box1.id,
      internalSKU: 'LUFFY-001',
      acquiredAt: new Date('2023-09-10'),
      purchase: {
        create: {
          purchasePrice: 25.0,
          purchaseDate: new Date('2023-09-10'),
          seller: 'CardMarket',
          shippingCost: 3.0,
          totalCost: 28.0,
        },
      },
      listing: {
        create: {
          platform: Platform.EBAY,
          title: 'Monkey D. Luffy Leader Card - Romance Dawn',
          listPrice: 60.0,
          status: ListingStatus.SOLD,
          listedAt: new Date('2023-12-01'),
          endedAt: new Date('2023-12-15'),
        },
      },
    },
  })

  // Create sale for Luffy
  await prisma.sale.create({
    data: {
      cardCopyId: luffyCopy.id,
      listingId: luffyCopy.listing?.id,
      salePrice: 55.0,
      saleDate: new Date('2023-12-15'),
      platformFees: 5.5,
      paymentFees: 1.65,
      shippingCost: 4.0,
      netProceeds: 43.85,
      profit: 15.85, // 43.85 - 28.0
      roi: 0.566, // 15.85 / 28.0 = 56.6%
      buyer: 'buyer@example.com',
    },
  })

  // Add price snapshots
  await prisma.priceSnapshot.createMany({
    data: [
      {
        cardId: charizard.id,
        source: 'tcgplayer',
        price: 2800.0,
        condition: Condition.NEAR_MINT,
        snapshotDate: new Date('2024-01-01'),
      },
      {
        cardId: charizard.id,
        source: 'tcgplayer',
        price: 2900.0,
        condition: Condition.NEAR_MINT,
        snapshotDate: new Date('2024-01-10'),
      },
    ],
  })

  console.log('✅ Sample data created')
  console.log('\n📊 Summary:')
  console.log('- 1 User created (admin@example.com / password123)')
  console.log('- 2 Locations created')
  console.log('- 3 Tags created')
  console.log('- 3 Cards created')
  console.log('- 3 Card copies created (1 owned, 1 listed, 1 sold)')
  console.log('- 1 Sale with profit calculation')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
