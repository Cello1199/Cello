'use client'

import { useEffect, useState } from 'react'
import { Navbar } from '@/components/layout/navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ExternalLink, Plus } from 'lucide-react'
import Link from 'next/link'

interface Listing {
  id: string
  platform: string
  title: string
  listPrice: number
  status: string
  url?: string
  listedAt?: Date
  cardCopy: {
    card: {
      name: string
      set?: string
    }
    purchase?: {
      totalCost: number
    }
  }
}

export default function ListingsPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchListings()
  }, [])

  const fetchListings = async () => {
    try {
      const response = await fetch('/api/listings')
      const data = await response.json()
      setListings(data.data || [])
    } catch (error) {
      console.error('Error fetching listings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <p>Loading listings...</p>
        </main>
      </>
    )
  }

  const activeListings = listings.filter(l => l.status === 'ACTIVE')
  const endedListings = listings.filter(l => l.status !== 'ACTIVE')

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Listings</h1>
          <Link href="/listings/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Listing
            </Button>
          </Link>
        </div>

        {/* Active Listings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Active Listings ({activeListings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {activeListings.length === 0 ? (
              <p className="text-muted-foreground">No active listings</p>
            ) : (
              <div className="space-y-4">
                {activeListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{listing.cardCopy.card.name}</h3>
                        <Badge variant="warning">ACTIVE</Badge>
                        <Badge variant="outline">{listing.platform}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {listing.title}
                      </p>
                      {listing.listedAt && (
                        <p className="text-xs text-muted-foreground">
                          Listed: {formatDate(listing.listedAt)}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div>
                        <div className="font-semibold text-lg">
                          {formatCurrency(listing.listPrice)}
                        </div>
                        {listing.cardCopy.purchase && (
                          <div className="text-xs text-muted-foreground">
                            Cost: {formatCurrency(listing.cardCopy.purchase.totalCost)}
                          </div>
                        )}
                      </div>
                      {listing.url && (
                        <a
                          href={listing.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ended Listings */}
        <Card>
          <CardHeader>
            <CardTitle>Past Listings ({endedListings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {endedListings.length === 0 ? (
              <p className="text-muted-foreground">No past listings</p>
            ) : (
              <div className="space-y-4">
                {endedListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{listing.cardCopy.card.name}</h3>
                        <Badge variant={listing.status === 'SOLD' ? 'success' : 'secondary'}>
                          {listing.status}
                        </Badge>
                        <Badge variant="outline">{listing.platform}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{listing.title}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(listing.listPrice)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  )
}
