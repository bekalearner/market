import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/shared/ui/shadcn/badge'
import type { User } from './types'

const roleLabels: Record<string, string> = { ADMIN: 'Админ', EDITOR: 'Редактор', VIEWER: 'Просмотр' }

export const userColumns = (): ColumnDef<User, unknown>[] => [
  { header: 'Имя', accessorKey: 'displayName', cell: ({ row }) => <span className="font-medium">{row.original.displayName}</span> },
  { header: 'Логин', accessorKey: 'username', cell: ({ row }) => <span className="text-muted-foreground">{row.original.username}</span> },
  { header: 'Роль', accessorKey: 'role', cell: ({ row }) => roleLabels[row.original.role] ?? row.original.role },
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
