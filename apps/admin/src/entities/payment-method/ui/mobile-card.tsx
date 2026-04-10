import { Badge } from '@/shared/ui/shadcn/badge'
import type { PaymentMethod } from '../types'

export function PaymentMethodMobileCard({ item }: { item: PaymentMethod }) {
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{item.name}</p>
          {item.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>}
        </div>
        <div className="shrink-0 ml-3">
          {item.isActive
            ? <Badge className="bg-green-500 text-[10px] px-1.5 py-0">Активен</Badge>
            : <Badge variant="outline" className="text-[10px] px-1.5 py-0">Скрыт</Badge>
          }
        </div>
      </div>
    </div>
  )
}
