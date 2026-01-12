'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ProfitBadge } from '@/components/cards/profit-badge'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Sale {
  id: string
  salePrice: number
  netProceeds: number
  profit: number
  roi: number | null
  saleDate: Date
  cardCopy: {
    card: {
      name: string
      set?: string
    }
    purchase?: {
      totalCost: number
    }
  }
  listing?: {
    platform: string
  }
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSales()
  }, [])

  const fetchSales = async () => {
    try {
      const response = await fetch('/api/sales')
      const data = await response.json()
      setSales(data.data || [])
    } catch (error) {
      console.error('Error fetching sales:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <p>Loading sales...</p>
        </main>
      </>
    )
  }

  const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0)
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0)

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-6">Sales</h1>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sales.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <ProfitBadge profit={totalProfit} showROI={false} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sales List */}
        <Card>
          <CardContent className="p-0">
            {sales.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">No sales recorded yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left text-sm text-muted-foreground">
                      <th className="p-4">Date</th>
                      <th className="p-4">Card</th>
                      <th className="p-4">Platform</th>
                      <th className="p-4">Sale Price</th>
                      <th className="p-4">Cost</th>
                      <th className="p-4">Net</th>
                      <th className="p-4">Profit</th>
                      <th className="p-4">ROI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 text-sm">{formatDate(sale.saleDate)}</td>
                        <td className="p-4">
                          <div className="font-semibold">{sale.cardCopy.card.name}</div>
                          {sale.cardCopy.card.set && (
                            <div className="text-xs text-muted-foreground">
                              {sale.cardCopy.card.set}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-sm">
                          {sale.listing?.platform || '-'}
                        </td>
                        <td className="p-4 text-sm font-semibold">
                          {formatCurrency(sale.salePrice)}
                        </td>
                        <td className="p-4 text-sm">
                          {sale.cardCopy.purchase
                            ? formatCurrency(sale.cardCopy.purchase.totalCost)
                            : '-'}
                        </td>
                        <td className="p-4 text-sm">
                          {formatCurrency(sale.netProceeds)}
                        </td>
                        <td className="p-4">
                          <ProfitBadge profit={sale.profit} roi={sale.roi} />
                        </td>
                        <td className="p-4 text-sm">
                          {sale.roi !== null ? `${(sale.roi * 100).toFixed(1)}%` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  )
}
