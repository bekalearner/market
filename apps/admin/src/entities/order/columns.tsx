import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import { formatPrice } from '@market/shared-utils'
import type { Order } from './types'

export const statusLabels: Record<string, { label: string; className: string }> = {
  NEW: { label: 'Новый', className: 'bg-blue-500 hover:bg-blue-600 text-white border-0' },
  PROCESSING: { label: 'В обработке', className: 'bg-yellow-500 hover:bg-yellow-600 text-white border-0' },
  COMPLETED: { label: 'Завершён', className: 'bg-green-500 hover:bg-green-600 text-white border-0' },
  CANCELLED: { label: 'Отменён', className: 'bg-red-500 hover:bg-red-600 text-white border-0' },
}

export const orderColumns = (): ColumnDef<Order, unknown>[] => [
  {
    header: '№',
    accessorKey: 'orderNumber',
    cell: ({ row }) => <span className="font-medium text-primary">{row.original.orderNumber}</span>,
  },
  {
    header: 'Клиент',
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.firstName}</div>
        <div className="text-xs text-muted-foreground">{row.original.phone}</div>
      </div>
    ),
  },
  {
    header: 'Сумма',
    accessorKey: 'total',
    cell: ({ row }) => <span className="font-medium">{formatPrice(row.original.total)}</span>,
  },
  {
    header: 'Статус',
    accessorKey: 'status',
    cell: ({ row }) => {
      const s = statusLabels[row.original.status] ?? { label: row.original.status, className: 'bg-gray-100 text-gray-700 border-0' }
      return <Badge className={s.className}>{s.label}</Badge>
    },
  },
  {
    header: 'Дата',
    accessorKey: 'createdAt',
    cell: ({ row }) => {
      const d = new Date(row.original.createdAt)
      return (
        <div className="text-sm">
          <span>{d.toLocaleDateString('ru-RU')}</span>
          <span className="text-muted-foreground ml-1">{d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      )
    },
  },
]
