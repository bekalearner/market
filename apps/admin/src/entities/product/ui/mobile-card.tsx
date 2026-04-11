import { Package } from 'lucide-react'
import { Badge } from '@/shared/ui/shadcn/badge'
import { formatPrice } from '@market/shared-utils'
import { RowActions } from '@/shared/ui/data'
import type { ProductListItem } from '../types'

const labelMap: Record<string, { label: string; cls: string }> = {
  NEW: { label: 'Новинка', cls: 'bg-blue-500 text-white' },
  HIT: { label: 'Хит', cls: 'bg-amber-500 text-white' },
  SALE: { label: 'Акция', cls: 'bg-red-500 text-white' },
}

type Props = {
  item: ProductListItem
  onEdit?: () => void
  onDelete?: () => void
}

export function ProductMobileCard({ item, onEdit, onDelete }: Props) {
  const img = item.image?.url
  const discount = item.oldPrice && item.oldPrice > item.price
    ? Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100)
    : 0

  return (
    <div className="relative rounded-xl border bg-card overflow-hidden active:bg-accent/30 transition-colors">
      <div className="flex gap-3 p-3">
        <div className="relative h-[72px] w-[72px] shrink-0 rounded-lg bg-muted overflow-hidden flex items-center justify-center">
          {img
            ? <img src={img} alt="" className="h-full w-full object-cover" />
            : <Package className="h-6 w-6 text-muted-foreground/30" />
          }
          {discount > 0 && (
            <span className="absolute top-0 left-0 bg-red-500 text-white text-[9px] font-bold px-1 py-0.5 rounded-br-md">-{discount}%</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium leading-snug line-clamp-2">{item.name}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-base font-bold">{formatPrice(item.price)}</span>
            {item.oldPrice != null && item.oldPrice > 0 && (
              <span className="text-xs text-muted-foreground line-through">{formatPrice(item.oldPrice)}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
            {(item.labels || []).map((l) => {
              const m = labelMap[l]
              return m ? <Badge key={l} className={`${m.cls} text-[9px] px-1.5 py-0 leading-4 font-medium`}>{m.label}</Badge> : null
            })}
            {item.category?.name && (
              <span className="text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{item.category.name}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить товар?" />
          )}
          <div className="flex items-center gap-1">
            <span className={`h-1.5 w-1.5 rounded-full ${item.inStock ? 'bg-green-500' : 'bg-red-400'}`} />
            <span className="text-[10px] text-muted-foreground">{item.inStock ? 'Есть' : 'Нет'}</span>
          </div>
          {!item.isActive && (
            <Badge variant="outline" className="text-[9px] px-1 py-0">Скрыт</Badge>
          )}
        </div>
      </div>
    </div>
  )
}
