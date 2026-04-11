import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import { ROLE_LABELS } from '@/shared/lib/roles'
import type { User } from './types'

export const userColumns = (): ColumnDef<User, unknown>[] => [
  { header: 'Имя', accessorKey: 'displayName', cell: ({ row }) => <span className="font-medium">{row.original.displayName}</span> },
  { header: 'Логин', accessorKey: 'username', cell: ({ row }) => <span className="text-muted-foreground">{row.original.username}</span> },
  { header: 'Роль', accessorKey: 'role', cell: ({ row }) => ROLE_LABELS[row.original.role as keyof typeof ROLE_LABELS] ?? row.original.role },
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
