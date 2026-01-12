import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatPercent, getProfitColor, getROIColor } from '@/lib/utils'

interface ProfitBadgeProps {
  profit: number
  roi?: number | null
  showROI?: boolean
}

export function ProfitBadge({ profit, roi, showROI = true }: ProfitBadgeProps) {
  const profitColor = getProfitColor(profit)
  const roiColor = roi !== null && roi !== undefined ? getROIColor(roi) : ''

  return (
    <div className="flex flex-col gap-1">
      <span className={`text-sm font-semibold ${profitColor}`}>
        {profit > 0 ? '+' : ''}
        {formatCurrency(profit)}
      </span>
      {showROI && roi !== null && roi !== undefined && (
        <span className={`text-xs ${roiColor}`}>
          ROI: {formatPercent(roi)}
        </span>
      )}
    </div>
  )
}
