import { Badge } from '@/shared/ui/shadcn/badge'
import type { PromoCode } from '../types'

export function PromoCodeMobileCard({ item }: { item: PromoCode }) {
  const isExpired = new Date(item.expiresAt) < new Date()
  const discountText = item.discountType === 'PERCENTAGE'
    ? `${item.discountValue}%`
    : `${Number(item.discountValue).toLocaleString('ru-RU')} сом`

  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-mono font-bold tracking-wider">{item.code}</span>
        <span className="text-sm font-semibold text-primary">-{discountText}</span>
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
