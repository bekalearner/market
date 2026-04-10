import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import type { DeliveryMethod } from './types'

export const deliveryMethodColumns = (): ColumnDef<DeliveryMethod, unknown>[] => [
  { header: 'Название', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  { header: 'Цена', accessorKey: 'price', cell: ({ row }) => row.original.price > 0 ? `${row.original.price.toLocaleString('ru-RU')} сом` : 'Бесплатно' },
  { header: 'Бесплатно от', cell: ({ row }) => row.original.freeFrom ? `${row.original.freeFrom.toLocaleString('ru-RU')} сом` : '—' },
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
