'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/navbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/cards/status-badge'
import { ProfitBadge } from '@/components/cards/profit-badge'
import { CardCopyWithRelations } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Search, Grid, List as ListIcon, Plus } from 'lucide-react'
import Link from 'next/link'

export default function CollectionPage() {
  const [copies, setCopies] = useState<CardCopyWithRelations[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchCollection()
  }, [])

  const fetchCollection = async () => {
    try {
      const response = await fetch('/api/cards')
      const data = await response.json()
      setCopies(data.data || [])
    } catch (error) {
      console.error('Error fetching collection:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCopies = copies.filter(copy =>
    copy.card.name.toLowerCase().includes(search.toLowerCase()) ||
    copy.card.set?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <p>Loading collection...</p>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Collection</h1>
          <Link href="/collection/add">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Card
            </Button>
          </Link>
        </div>

        {/* Search and View Toggle */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search cards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Collection Display */}
        {filteredCopies.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No cards found. Start adding to your collection!</p>
            </CardContent>
          </Card>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCopies.map((copy) => (
              <Link key={copy.id} href={`/cards/${copy.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4">
                    <div className="mb-2">
                      <StatusBadge status={copy.status} />
                    </div>
                    <h3 className="font-bold text-lg mb-1">{copy.card.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {copy.card.set} {copy.card.setNumber && `#${copy.card.setNumber}`}
                    </p>
                    <p className="text-sm mb-2">
                      {copy.condition}
                      {copy.isGraded && ` • ${copy.gradingCompany} ${copy.grade}`}
                    </p>
                    {copy.purchase && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Paid: </span>
                        <span className="font-semibold">{formatCurrency(copy.purchase.totalCost)}</span>
                      </div>
                    )}
                    {copy.sale && (
                      <div className="mt-2 pt-2 border-t">
                        <ProfitBadge profit={copy.sale.profit} roi={copy.sale.roi} />
                      </div>
                    )}
                    {copy.listing && !copy.sale && (
                      <div className="mt-2 pt-2 border-t text-sm">
                        <span className="text-muted-foreground">Listed: </span>
                        <span className="font-semibold">{formatCurrency(copy.listing.listPrice)}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b">
                    <tr className="text-left text-sm text-muted-foreground">
                      <th className="p-4">Card</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Condition</th>
                      <th className="p-4">Purchase</th>
                      <th className="p-4">Value/Sale</th>
                      <th className="p-4">Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCopies.map((copy) => (
                      <tr key={copy.id} className="border-b hover:bg-muted/50 cursor-pointer">
                        <td className="p-4">
                          <Link href={`/cards/${copy.id}`}>
                            <div>
                              <div className="font-semibold">{copy.card.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {copy.card.set} {copy.card.setNumber && `#${copy.card.setNumber}`}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="p-4">
                          <StatusBadge status={copy.status} />
                        </td>
                        <td className="p-4 text-sm">
                          {copy.condition}
                          {copy.isGraded && (
                            <div className="text-xs text-muted-foreground">
                              {copy.gradingCompany} {copy.grade}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-sm">
                          {copy.purchase ? (
                            <>
                              {formatCurrency(copy.purchase.totalCost)}
                              <div className="text-xs text-muted-foreground">
                                {formatDate(copy.purchase.purchaseDate)}
                              </div>
                            </>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="p-4 text-sm">
                          {copy.sale ? (
                            <>
                              {formatCurrency(copy.sale.netProceeds)}
                              <div className="text-xs text-muted-foreground">
                                {formatDate(copy.sale.saleDate)}
                              </div>
                            </>
                          ) : copy.listing ? (
                            formatCurrency(copy.listing.listPrice)
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="p-4">
                          {copy.sale && (
                            <ProfitBadge profit={copy.sale.profit} roi={copy.sale.roi} showROI={false} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </>
  )
}
