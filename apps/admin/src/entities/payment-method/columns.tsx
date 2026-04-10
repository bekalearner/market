import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import type { PaymentMethod } from './types'

export const paymentMethodColumns = (): ColumnDef<PaymentMethod, unknown>[] => [
  { header: 'Название', accessorKey: 'name', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  { header: 'Описание', accessorKey: 'description', cell: ({ row }) => <span className="text-muted-foreground">{row.original.description ?? '—'}</span> },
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
