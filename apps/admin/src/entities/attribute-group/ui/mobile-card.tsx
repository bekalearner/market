import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import type { AttributeGroup } from '../types'

const typeLabels: Record<string, { label: string; cls: string }> = {
  SELECT: { label: 'Список', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },

  BOOLEAN: { label: 'Да/Нет', cls: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
  TEXT: { label: 'Текст', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  NUMBER: { label: 'Число', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' },
}

type Props = {
  item: AttributeGroup
  onEdit?: () => void
  onDelete?: () => void
}

export function AttributeGroupMobileCard({ item, onEdit, onDelete }: Props) {
  const t = typeLabels[item.type] ?? { label: item.type, cls: 'bg-gray-100 text-gray-700' }
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium truncate">{item.name}</p>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${t.cls}`}>{t.label}</Badge>
          {(onEdit || onDelete) && (
            <RowActions onEdit={onEdit} onDelete={onDelete} deleteTitle="Удалить характеристику?" />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {item.values.length > 0 && <span>{item.values.length} знач.</span>}
        {item.filterable && <Badge variant="outline" className="text-[9px] px-1 py-0">Фильтр</Badge>}
        {item.unit && <span>({item.unit})</span>}
      </div>
    </div>
  )
}
