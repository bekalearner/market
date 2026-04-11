import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import type { DeliveryMethod } from '../types'

type Props = {
  item: DeliveryMethod
  onEdit?: () => void
  onDelete?: () => void
}

export function DeliveryMethodMobileCard({ item, onEdit, onDelete }: Props) {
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
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить способ доставки?" />
          )}
        </div>
      </div>
    </div>
  )
}
