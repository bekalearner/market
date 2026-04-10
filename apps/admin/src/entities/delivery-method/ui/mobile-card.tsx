import { Badge } from '@/shared/ui/shadcn/badge'
import type { DeliveryMethod } from '../types'

export function DeliveryMethodMobileCard({ item }: { item: DeliveryMethod }) {
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{item.name}</p>
          {item.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-3">
          <span className="text-sm font-semibold">{item.price > 0 ? `${item.price} сом` : 'Бесплатно'}</span>
          {!item.isActive && <Badge variant="outline" className="text-[10px] px-1 py-0">Скрыт</Badge>}
        </div>
      </div>
    </div>
  )
}
