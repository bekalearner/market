import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import type { Banner } from './types'

export const bannerColumns = (): ColumnDef<Banner, unknown>[] => [
  {
    header: 'Баннер',
    accessorKey: 'title',
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.imageUrl && <img src={row.original.imageUrl} alt={row.original.title} className="h-10 w-16 rounded object-cover" />}
        <div>
          <div className="font-medium">{row.original.title}</div>
          {row.original.subtitle && <div className="text-xs text-muted-foreground">{row.original.subtitle}</div>}
        </div>
      </div>
    ),
  },
  { header: 'Тип', accessorKey: 'type' },
  {
    header: 'Статус',
    accessorKey: 'isActive',
    cell: ({ row }) => (
      row.original.isActive
        ? <Badge variant="default" className="bg-green-500">Активен</Badge>
        : <Badge variant="destructive">Неактивен</Badge>
    ),
  },
]
