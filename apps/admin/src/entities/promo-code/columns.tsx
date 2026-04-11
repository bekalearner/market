import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import { formatPrice } from '@market/shared-utils'
import type { PromoCode } from './types'

export const promoCodeColumns = (): ColumnDef<PromoCode, unknown>[] => [
  { header: 'Код', accessorKey: 'code', cell: ({ row }) => <span className="font-mono font-medium">{row.original.code}</span> },
  {
    header: 'Скидка',
    cell: ({ row }) => row.original.discountType === 'PERCENTAGE' ? `${row.original.discountValue}%` : formatPrice(row.original.discountValue),
  },
  { header: 'Использований', cell: ({ row }) => `${row.original.usageCount}${row.original.usageLimit ? ` / ${row.original.usageLimit}` : ''}` },
  {
    header: 'Статус',
    accessorKey: 'isActive',
    cell: ({ row }) => (
      row.original.isActive
        ? <Badge variant="default" className="bg-green-500">Активен</Badge>
        : <Badge variant="destructive">Неактивен</Badge>
    ),
  },
  {
    header: 'Действует до',
    accessorKey: 'expiresAt',
    cell: ({ row }) => new Date(row.original.expiresAt).toLocaleDateString('ru-RU'),
  },
]
