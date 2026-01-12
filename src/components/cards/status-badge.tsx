import { Badge } from '@/components/ui/badge'
import { CardCopyStatus } from '@prisma/client'

interface StatusBadgeProps {
  status: CardCopyStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<CardCopyStatus, { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' }> = {
    OWNED: { label: 'Owned', variant: 'default' },
    LISTED: { label: 'Listed', variant: 'warning' },
    SOLD: { label: 'Sold', variant: 'success' },
  }

  const config = variants[status]

  return <Badge variant={config.variant as any}>{config.label}</Badge>
}
