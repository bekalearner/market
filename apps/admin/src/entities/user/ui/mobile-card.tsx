import { Badge } from '@/shared/ui/shadcn/badge'
import { RowActions } from '@/shared/ui/data'
import { ROLE_LABELS } from '@/shared/lib/roles'
import type { User } from '../types'

const ROLE_COLORS: Record<string, string> = {
  SUPERADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  ADMIN: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  EDITOR: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  SELLER: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
}

type Props = {
  item: User
  onEdit?: () => void
}

export function UserMobileCard({ item, onEdit }: Props) {
  const r = { label: ROLE_LABELS[item.role as keyof typeof ROLE_LABELS] ?? item.role, cls: ROLE_COLORS[item.role] ?? 'bg-gray-100 text-gray-700' }
  return (
    <div className="rounded-xl border bg-card p-3 active:bg-accent/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary shrink-0">
          {item.displayName?.[0] ?? '?'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{item.displayName}</p>
          <p className="text-xs text-muted-foreground">@{item.username}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${r.cls}`}>{r.label}</Badge>
          {!item.isActive && <Badge variant="outline" className="text-[10px] px-1 py-0">Откл</Badge>}
          {onEdit && (
            <RowActions onEdit={onEdit} />
          )}
        </div>
      </div>
    </div>
  )
}
