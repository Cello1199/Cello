'use client'

import { Navbar } from '@/components/layout/navbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function SettingsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>

        <div className="space-y-6">
          {/* eBay Integration */}
          <Card>
            <CardHeader>
              <CardTitle>eBay Integration</CardTitle>
              <CardDescription>
                Configure eBay API credentials for automatic listing sync
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">App ID</label>
                <Input placeholder="Your eBay App ID" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cert ID</label>
                <Input type="password" placeholder="Your eBay Cert ID" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dev ID</label>
                <Input type="password" placeholder="Your eBay Dev ID" />
              </div>
              <Button>Save Credentials</Button>
              <p className="text-xs text-muted-foreground mt-2">
                Note: eBay API integration is optional. Without credentials, you can manually
                enter listing data and URLs.
              </p>
            </CardContent>
          </Card>

          {/* Locations */}
          <Card>
            <CardHeader>
              <CardTitle>Storage Locations</CardTitle>
              <CardDescription>
                Manage where you store your cards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Feature coming soon. For now, locations are managed via database.
              </p>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
              <CardDescription>
                Organize your collection with custom tags
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Feature coming soon. For now, tags are managed via database.
              </p>
            </CardContent>
          </Card>

          {/* CSV Export */}
          <Card>
            <CardHeader>
              <CardTitle>Data Export</CardTitle>
              <CardDescription>
                Export your collection data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline">Export Collection (CSV)</Button>
              <Button variant="outline">Export Sales (CSV)</Button>
              <Button variant="outline">Export All Data (CSV)</Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  )
}
