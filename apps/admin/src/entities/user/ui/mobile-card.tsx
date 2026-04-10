import { Badge } from '@/shared/ui/shadcn/badge'
import type { User } from '../types'

const roleLabels: Record<string, { label: string; cls: string }> = {
  ADMIN: { label: 'Админ', cls: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
  EDITOR: { label: 'Редактор', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  VIEWER: { label: 'Просмотр', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
}

export function UserMobileCard({ item }: { item: User }) {
  const r = roleLabels[item.role] ?? { label: item.role, cls: 'bg-gray-100 text-gray-700' }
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
        </div>
      </div>
    </div>
  )
}
