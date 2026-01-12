import { CardCopyWithRelations } from './types'
import { formatDate, formatCurrency } from './utils'

// Export collection to CSV
export function exportCollectionToCSV(copies: CardCopyWithRelations[]): string {
  const headers = [
    'Card Name',
    'Game',
    'Set',
    'Set Number',
    'Variant',
    'Condition',
    'Graded',
    'Grading Company',
    'Grade',
    'Status',
    'Location',
    'Purchase Price',
    'Purchase Date',
    'Total Cost',
    'List Price',
    'Sale Price',
    'Net Proceeds',
    'Profit',
    'ROI',
    'Notes',
    'Internal SKU',
  ]

  const rows = copies.map(copy => [
    copy.card.name,
    copy.card.game,
    copy.card.set || '',
    copy.card.setNumber || '',
    copy.card.variant || '',
    copy.condition,
    copy.isGraded ? 'Yes' : 'No',
    copy.gradingCompany || '',
    copy.grade?.toString() || '',
    copy.status,
    copy.location?.name || '',
    copy.purchase?.purchasePrice?.toString() || '',
    copy.purchase?.purchaseDate ? formatDate(copy.purchase.purchaseDate) : '',
    copy.purchase?.totalCost?.toString() || '',
    copy.listing?.listPrice?.toString() || '',
    copy.sale?.salePrice?.toString() || '',
    copy.sale?.netProceeds?.toString() || '',
    copy.sale?.profit?.toString() || '',
    copy.sale?.roi ? (copy.sale.roi * 100).toFixed(2) + '%' : '',
    copy.notes || '',
    copy.internalSKU || '',
  ])

  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n')
}

// Export sales to CSV
export function exportSalesToCSV(sales: any[]): string {
  const headers = [
    'Sale Date',
    'Card Name',
    'Game',
    'Set',
    'Platform',
    'Sale Price',
    'Platform Fees',
    'Payment Fees',
    'Shipping Cost',
    'Other Costs',
    'Net Proceeds',
    'Purchase Cost',
    'Profit',
    'ROI %',
    'Buyer',
  ]

  const rows = sales.map(sale => [
    formatDate(sale.saleDate),
    sale.cardCopy.card.name,
    sale.cardCopy.card.game,
    sale.cardCopy.card.set || '',
    sale.listing?.platform || '',
    sale.salePrice.toString(),
    sale.platformFees.toString(),
    sale.paymentFees.toString(),
    sale.shippingCost.toString(),
    sale.otherCosts.toString(),
    sale.netProceeds.toString(),
    sale.cardCopy.purchase?.totalCost?.toString() || '',
    sale.profit.toString(),
    sale.roi ? (sale.roi * 100).toFixed(2) : '',
    sale.buyer || '',
  ])

  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n')
}

// Parse CSV for import
export function parseCSV(csvText: string): any[] {
  const lines = csvText.split('\n').filter(line => line.trim())
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
  const rows: any[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
    const row: any = {}

    headers.forEach((header, index) => {
      row[header] = values[index] || ''
    })

    rows.push(row)
  }

  return rows
}

// Download CSV file
export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
