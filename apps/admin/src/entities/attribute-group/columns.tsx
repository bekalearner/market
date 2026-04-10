import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import type { AttributeGroup } from './types'

const typeLabels: Record<string, string> = {
  SELECT: 'Список',
  BOOLEAN: 'Да/Нет',
  TEXT: 'Текст',
  NUMBER: 'Число',
}

export const attributeGroupColumns = (): ColumnDef<AttributeGroup & { categoriesCount?: number }, unknown>[] => [
  { header: 'Название', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  {
    header: 'Тип',
    accessorKey: 'type',
    cell: ({ row }) => <Badge variant="secondary">{typeLabels[row.original.type] || row.original.type}</Badge>,
  },
  {
    header: 'Значения',
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.values.length > 0 ? `${row.original.values.length} шт.` : '—'}</span>,
  },
  {
    header: 'Фильтр',
    accessorKey: 'filterable',
    cell: ({ row }) => row.original.filterable
      ? <Badge className="bg-green-500">Да</Badge>
      : <Badge variant="secondary">Нет</Badge>,
  },
  {
    header: 'Категории',
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{(row.original as AttributeGroup & { categoriesCount?: number }).categoriesCount ?? 0}</span>,
  },
]
