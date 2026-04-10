'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/shadcn/button'
import { cn } from '@/shared/lib/utils'

const PAGE_SIZES = [10, 15, 20, 50]

type DataPaginationProps = {
  page: number
  totalPages: number
  limit: number
  total?: number
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
}

export function DataPagination({ page, totalPages, limit, total, onPageChange, onLimitChange }: DataPaginationProps) {
  if (totalPages <= 1 && total != null && total <= PAGE_SIZES[0]) return null

  const pages: number[] = []
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  for (let i = Math.max(1, start); i <= end; i++) pages.push(i)

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="rounded-md border bg-background px-2 py-1.5 text-sm outline-none"
        >
          {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {total != null && <span>из {total}</span>}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="sm:hidden text-sm text-muted-foreground px-2 min-w-[60px] text-center">{page} / {totalPages}</span>

          <div className="hidden sm:flex items-center gap-1">
            {pages.map((p) => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon"
                className={cn('h-8 w-8 text-xs', p === page && 'pointer-events-none')}
                onClick={() => onPageChange(p)}>
                {p}
              </Button>
            ))}
          </div>

          <Button variant="outline" size="icon" className="h-8 w-8" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
