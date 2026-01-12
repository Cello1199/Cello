import { prisma } from '@/lib/prisma'
import { DashboardStats } from '@/lib/types'
import { CardCopyStatus } from '@prisma/client'
import { startOfMonth, format } from 'date-fns'

export class AnalyticsService {
  // Get dashboard statistics
  async getDashboardStats(): Promise<DashboardStats> {
    // Get all card copies with relations
    const cardCopies = await prisma.cardCopy.findMany({
      include: {
        card: true,
        purchase: true,
        sale: true,
        listing: true,
      },
    })

    // Calculate total invested (all purchases)
    const totalInvested = cardCopies
      .filter(c => c.purchase)
      .reduce((sum, c) => sum + (c.purchase?.totalCost || 0), 0)

    // Calculate realized profit (sold cards)
    const soldCopies = cardCopies.filter(c => c.status === CardCopyStatus.SOLD && c.sale)
    const realizedProfit = soldCopies.reduce((sum, c) => sum + (c.sale?.profit || 0), 0)

    // Calculate unrealized P/L (owned + listed)
    // For simplicity, we'll use purchase price as current value (can be enhanced with price snapshots)
    const activeCopies = cardCopies.filter(
      c => c.status === CardCopyStatus.OWNED || c.status === CardCopyStatus.LISTED
    )

    // Estimate current value (you can enhance this with latest price snapshots)
    const totalValue = activeCopies.reduce((sum, c) => {
      if (c.listing) {
        return sum + c.listing.listPrice
      }
      // Use purchase price as fallback
      return sum + (c.purchase?.totalCost || 0)
    }, 0)

    const investedInActive = activeCopies.reduce(
      (sum, c) => sum + (c.purchase?.totalCost || 0),
      0
    )
    const unrealizedPnL = totalValue - investedInActive

    // Count by status
    const ownedCount = cardCopies.filter(c => c.status === CardCopyStatus.OWNED).length
    const listedCount = cardCopies.filter(c => c.status === CardCopyStatus.LISTED).length
    const soldCount = cardCopies.filter(c => c.status === CardCopyStatus.SOLD).length

    // Monthly sales
    const monthlySalesData = await this.getMonthlySales()

    // Top winners and losers
    const topWinners = soldCopies
      .filter(c => c.sale && c.sale.profit > 0)
      .sort((a, b) => (b.sale?.profit || 0) - (a.sale?.profit || 0))
      .slice(0, 10)
      .map(c => ({
        cardCopyId: c.id,
        cardName: c.card.name,
        profit: c.sale?.profit || 0,
        roi: c.sale?.roi || 0,
      }))

    const topLosers = soldCopies
      .filter(c => c.sale && c.sale.profit < 0)
      .sort((a, b) => (a.sale?.profit || 0) - (b.sale?.profit || 0))
      .slice(0, 10)
      .map(c => ({
        cardCopyId: c.id,
        cardName: c.card.name,
        profit: c.sale?.profit || 0,
        roi: c.sale?.roi || 0,
      }))

    return {
      totalValue,
      totalInvested,
      realizedProfit,
      unrealizedPnL,
      ownedCount,
      listedCount,
      soldCount,
      monthlySales: monthlySalesData,
      topWinners,
      topLosers,
    }
  }

  // Get monthly sales data for charts
  async getMonthlySales(months: number = 12) {
    const sales = await prisma.sale.findMany({
      where: {
        saleDate: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - months)),
        },
      },
      orderBy: { saleDate: 'asc' },
    })

    // Group by month
    const monthlyData: Record<string, { sales: number; profit: number }> = {}

    sales.forEach(sale => {
      const monthKey = format(startOfMonth(sale.saleDate), 'yyyy-MM')

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { sales: 0, profit: 0 }
      }

      monthlyData[monthKey].sales += sale.salePrice
      monthlyData[monthKey].profit += sale.profit
    })

    // Convert to array
    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        month,
        sales: data.sales,
        profit: data.profit,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }

  // Get collection value breakdown by game
  async getValueByGame() {
    const cardCopies = await prisma.cardCopy.findMany({
      where: {
        status: {
          in: [CardCopyStatus.OWNED, CardCopyStatus.LISTED],
        },
      },
      include: {
        card: true,
        purchase: true,
        listing: true,
      },
    })

    const gameData: Record<
      string,
      { count: number; invested: number; currentValue: number }
    > = {}

    cardCopies.forEach(copy => {
      const game = copy.card.game

      if (!gameData[game]) {
        gameData[game] = { count: 0, invested: 0, currentValue: 0 }
      }

      gameData[game].count++
      gameData[game].invested += copy.purchase?.totalCost || 0
      gameData[game].currentValue += copy.listing?.listPrice || copy.purchase?.totalCost || 0
    })

    return Object.entries(gameData).map(([game, data]) => ({
      game,
      ...data,
      unrealizedPnL: data.currentValue - data.invested,
    }))
  }

  // Get collection summary by condition
  async getCollectionByCondition() {
    const result = await prisma.cardCopy.groupBy({
      by: ['condition', 'status'],
      _count: true,
      where: {
        status: {
          in: [CardCopyStatus.OWNED, CardCopyStatus.LISTED],
        },
      },
    })

    return result.map(r => ({
      condition: r.condition,
      status: r.status,
      count: r._count,
    }))
  }

  // Get graded vs raw stats
  async getGradedStats() {
    const [graded, raw] = await Promise.all([
      prisma.cardCopy.count({
        where: {
          isGraded: true,
          status: {
            in: [CardCopyStatus.OWNED, CardCopyStatus.LISTED],
          },
        },
      }),
      prisma.cardCopy.count({
        where: {
          isGraded: false,
          status: {
            in: [CardCopyStatus.OWNED, CardCopyStatus.LISTED],
          },
        },
      }),
    ])

    return { graded, raw, total: graded + raw }
  }

  // Get recent activity
  async getRecentActivity(limit: number = 20) {
    const auditLogs = await prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        cardCopy: {
          include: {
            card: true,
          },
        },
      },
    })

    return auditLogs
  }
}

export const analyticsService = new AnalyticsService()
