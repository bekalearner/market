import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import { formatPrice } from '@market/shared-utils'
import type { ProductListItem } from './types'

const labelMap: Record<string, { label: string; className: string }> = {
  NEW: { label: 'Новинка', className: 'bg-blue-500' },
  HIT: { label: 'Хит', className: 'bg-amber-500' },
  SALE: { label: 'Акция', className: 'bg-red-500' },
}

export const productColumns = (): ColumnDef<ProductListItem, unknown>[] => [
  {
    header: 'Товар',
    accessorKey: 'name',
    cell: ({ row }) => {
      const img = row.original.image?.url
      return (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-lg border bg-muted overflow-hidden">
            {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">{row.original.name[0]}</div>}
          </div>
          <div className="min-w-0">
            <div className="font-medium truncate">{row.original.name}</div>
          </div>
        </div>
      )
    },
  },
  {
    header: 'Цена',
    accessorKey: 'price',
    cell: ({ row }) => (
      <div>
        <span className="font-medium">{formatPrice(row.original.price)}</span>
        {row.original.oldPrice && (
          <span className="text-xs text-muted-foreground line-through ml-1.5">{formatPrice(row.original.oldPrice)}</span>
        )}
      </div>
    ),
  },
  {
    header: 'Метки',
    accessorKey: 'labels',
    cell: ({ row }) => {
      const labels = row.original.labels || []
      if (!labels.length) return null
      return (
        <div className="flex gap-1">
          {labels.map((l: string) => {
            const m = labelMap[l]
            return m ? <Badge key={l} className={`${m.className} text-[10px] px-1.5 py-0`}>{m.label}</Badge> : null
          })}
        </div>
      )
    },
  },
  {
    header: 'Статус',
    accessorKey: 'inStock',
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <span className={`h-2 w-2 rounded-full ${row.original.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-xs">{row.original.inStock ? 'В наличии' : 'Нет'}</span>
      </div>
    ),
  },
]
