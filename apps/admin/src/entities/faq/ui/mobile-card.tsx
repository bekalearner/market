import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import type { Faq } from '../types'

type Props = {
  item: Faq
  onEdit?: () => void
  onDelete?: () => void
}

export function FaqMobileCard({ item, onEdit, onDelete }: Props) {
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors space-y-1">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-tight line-clamp-2">{item.question}</p>
        <div className="flex items-center gap-1.5 shrink-0">
          {!item.isActive && <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">Скрыт</Badge>}
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить вопрос?" />
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{item.answer}</p>
    </div>
  )
}
