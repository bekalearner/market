import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import { formatPrice } from '@market/shared-utils'
import type { PromoCode } from '../types'

type Props = {
  item: PromoCode
  onEdit?: () => void
  onDelete?: () => void
}

export function PromoCodeMobileCard({ item, onEdit, onDelete }: Props) {
  const isExpired = new Date(item.expiresAt) < new Date()
  const discountText = item.discountType === 'PERCENTAGE'
    ? `${item.discountValue}%`
    : formatPrice(Number(item.discountValue))

  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-mono font-bold tracking-wider">{item.code}</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-primary">-{discountText}</span>
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить промокод?" />
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {item.isActive && !isExpired
          ? <Badge className="bg-green-500 text-[10px] px-1.5 py-0">Активен</Badge>
          : <Badge variant="outline" className="text-[10px] px-1.5 py-0">{isExpired ? 'Истёк' : 'Скрыт'}</Badge>
        }
        {item.usageLimit != null && (
          <span className="text-[11px] text-muted-foreground">{item.usageCount}/{item.usageLimit} исп.</span>
        )}
      </div>
    </div>
  )
}
