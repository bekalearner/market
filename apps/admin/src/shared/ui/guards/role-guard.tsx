'use client'

import { useQuery } from '@tanstack/react-query'
import { authService } from '@/shared/api/auth'
import { hasAccess, type Role } from '@/shared/lib/roles'
import { ShieldAlert } from 'lucide-react'

export function RoleGuard({ minRole, children }: { minRole: Role; children: React.ReactNode }) {
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: authService.me, retry: false });

  if (!user) return null;
  if (hasAccess(user.role, minRole)) return <>{children}</>;

  return (
    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
      <ShieldAlert className="h-12 w-12 mb-4" />
      <p className="text-lg font-medium">Нет доступа</p>
      <p className="text-sm mt-1">Эта страница доступна только для роли {minRole === 'ADMIN' ? 'Администратор' : 'Редактор'}</p>
    </div>
  );
}
