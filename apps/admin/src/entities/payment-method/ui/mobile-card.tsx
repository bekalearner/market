import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import type { PaymentMethod } from '../types'

type Props = {
  item: PaymentMethod
  onEdit?: () => void
  onDelete?: () => void
}

export function PaymentMethodMobileCard({ item, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{item.name}</p>
          {item.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{item.description}</p>}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-3">
          {item.isActive
            ? <Badge className="bg-green-500 text-[10px] px-1.5 py-0">Активен</Badge>
            : <Badge variant="outline" className="text-[10px] px-1.5 py-0">Скрыт</Badge>
          }
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить способ оплаты?" />
          )}
        </div>
      </div>
    </div>
  )
}
