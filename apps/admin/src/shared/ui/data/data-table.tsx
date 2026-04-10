'use client'

import { useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/shadcn/table'
import { Checkbox } from '@/shared/ui/shadcn/checkbox'
import { cn } from '@/shared/lib/utils'

type DataTableProps<T> = {
  data: T[]
  columns: ColumnDef<T, unknown>[]
  className?: string
  selectable?: boolean
  toolbar?: (selectedIds: string[]) => React.ReactNode
  getRowId?: (row: T) => string
  onRowClick?: (row: T) => void
  /** Render mobile card — if provided, cards show on small screens instead of table */
  renderCard?: (item: T, index: number) => React.ReactNode
}

export function DataTable<T>({ data, columns, className, selectable, toolbar, getRowId, onRowClick, renderCard }: DataTableProps<T>) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const indexColumn: ColumnDef<T, unknown> = {
    id: '_index',
    header: '№',
    cell: ({ row }) => <span className="text-muted-foreground text-xs">{row.index + 1}</span>,
    size: 40,
  }

  const allColumns: ColumnDef<T, unknown>[] = selectable
    ? [
        {
          id: 'select',
          header: ({ table }) => (
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
              aria-label="Выбрать все"
            />
          ),
          cell: ({ row }) => (
            <div onClick={(e) => e.stopPropagation()}>
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(v) => row.toggleSelected(!!v)}
                aria-label="Выбрать строку"
              />
            </div>
          ),
          enableSorting: false,
          enableHiding: false,
          size: 40,
        },
        indexColumn,
        ...columns,
      ]
    : [indexColumn, ...columns]

  const table = useReactTable({
    data,
    columns: allColumns,
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableRowSelection: !!selectable,
    getRowId: getRowId ?? ((row: T) => (row as Record<string, unknown>).id as string),
  })

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])

  return (
    <div className="space-y-3">
      {selectable && selectedIds.length > 0 && toolbar && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="text-sm text-muted-foreground">Выбрано: {selectedIds.length}</span>
          {toolbar(selectedIds)}
          <button type="button" onClick={() => setRowSelection({})} className="ml-auto text-xs text-muted-foreground hover:text-foreground">
            Снять выделение
          </button>
        </div>
      )}

      {/* Mobile cards */}
      {renderCard && (
        <div className="md:hidden space-y-2">
          {data.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">Нет данных</div>
          ) : (
            data.map((item, i) => (
              <div
                key={(item as Record<string, unknown>).id as string ?? i}
                onClick={() => onRowClick?.(item)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                {renderCard(item, i)}
              </div>
            ))
          )}
        </div>
      )}

      {/* Desktop table */}
      <div className={cn('rounded-xl border', renderCard ? 'hidden md:block' : '', className)}>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className={header.id === 'actions' ? 'text-right' : ''} style={header.column.getSize() !== 150 ? { width: header.column.getSize() } : undefined}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={allColumns.length} className="h-24 text-center text-muted-foreground">
                  Нет данных
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'} className={onRowClick ? 'cursor-pointer' : ''} onClick={() => onRowClick?.(row.original)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.id === 'actions' ? 'text-right' : ''}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
