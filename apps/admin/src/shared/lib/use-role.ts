'use client'

import { useQuery } from '@tanstack/react-query'
import { authService } from '@/shared/api/auth'
import { hasAccess, type Role } from './roles'

export function useRole() {
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: authService.me, retry: false });
  const role = (user?.role as Role) ?? 'SELLER';

  return {
    userId: (user?.id as string) ?? null,
    role,
    isSeller: hasAccess(role, 'SELLER'),
    isEditor: hasAccess(role, 'EDITOR'),
    isAdmin: hasAccess(role, 'ADMIN'),
    isSuperAdmin: role === 'SUPERADMIN',
    can: (allowed: Role | Role[]) => hasAccess(role, allowed),
  };
}
