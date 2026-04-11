import { Badge } from '@/shared/ui/shadcn/badge'
import { formatPrice } from '@market/shared-utils'
import type { Order } from '../types'

const statusMap: Record<string, { label: string; cls: string }> = {
  NEW: { label: 'Новый', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  PROCESSING: { label: 'В обработке', cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
  COMPLETED: { label: 'Выполнен', cls: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
  CANCELLED: { label: 'Отменён', cls: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
}

export function OrderMobileCard({ item }: { item: Order }) {
  const s = statusMap[item.status] ?? { label: item.status, cls: 'bg-gray-100 text-gray-700' }
  const date = new Date(item.createdAt)

  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-primary">{item.orderNumber}</span>
        <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 ${s.cls}`}>{s.label}</Badge>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm">{item.firstName} {item.lastName}</span>
        <span className="text-sm font-semibold">{formatPrice(Number(item.total))}</span>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{item.phone}</span>
        <span>{date.toLocaleDateString('ru-RU')}, {date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  )
}
