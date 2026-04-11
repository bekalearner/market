import { createCrudService } from '@/shared/lib/crud'
import { api } from '@/shared/api/client'
import type { User, UserDataDto } from '../types'

export const userService = {
  ...createCrudService<User, UserDataDto>('/admin/users'),
  resetPassword: (id: string): Promise<{ success: boolean; tempPassword: string }> =>
    api.post(`/admin/users/${id}/reset-password`).then((r) => r.data.data ?? r.data),
}
