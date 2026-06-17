import { Badge } from '@/components/ui/badge'
import type { PageStatus } from '../../lib/types'
import { cn } from '../../lib/cn'

const variantMap: Record<PageStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  draft: 'secondary',
  in_review: 'outline',
  approved: 'default',
  published: 'default',
}

const classMap: Record<PageStatus, string> = {
  draft: 'bg-status-draft text-foreground',
  in_review: 'bg-status-review text-foreground',
  approved: 'bg-status-approved text-primary-foreground',
  published: 'bg-status-published text-primary-foreground',
}

export function StatusBadge({ status }: { status: PageStatus }) {
  return (
    <Badge variant={variantMap[status]} className={cn('capitalize', classMap[status])}>
      {status.replace('_', ' ')}
    </Badge>
  )
}
