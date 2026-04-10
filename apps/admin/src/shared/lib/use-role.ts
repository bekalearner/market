'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { hasAccess, type Role } from './roles'

const authApi = { me: () => api.get('/admin/auth/me').then((r) => r.data.data ?? r.data) };

export function useRole() {
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: authApi.me, retry: false });
  const role = (user?.role as Role) ?? 'VIEWER';

  return {
    role,
    isViewer: role === 'VIEWER',
    isEditor: hasAccess(role, 'EDITOR'),
    isAdmin: hasAccess(role, 'ADMIN'),
    can: (minRole: Role) => hasAccess(role, minRole),
  };
}
