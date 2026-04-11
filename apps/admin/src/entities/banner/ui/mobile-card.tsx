import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import { Image as ImageIcon } from 'lucide-react'
import type { Banner } from '../types'

const typeLabels: Record<string, string> = { HERO: 'Hero', PROMO: 'Промо' }

type Props = {
  item: Banner
  onEdit?: () => void
  onDelete?: () => void
}

export function BannerMobileCard({ item, onEdit, onDelete }: Props) {
  return (
    <div className="flex gap-3 rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors">
      <div className="h-14 w-20 shrink-0 rounded-lg bg-muted overflow-hidden flex items-center justify-center">
        {item.imageUrl && item.imageUrl !== '/no-image.svg'
          ? <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
          : <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
        }
      </div>
      <div className="flex-1 min-w-0 space-y-1">
        <p className="text-sm font-medium leading-tight truncate">{item.title}</p>
        {item.subtitle && <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>}
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{typeLabels[item.type] ?? item.type}</Badge>
          {!item.isActive && <Badge variant="outline" className="text-[10px] px-1.5 py-0">Скрыт</Badge>}
        </div>
      </div>
      <div className="shrink-0">
        {(onEdit || onDelete) && (
          <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить баннер?" />
        )}
      </div>
    </div>
  )
}
