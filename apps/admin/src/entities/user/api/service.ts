import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { User, UserDtoParams, UserDataDto } from '../types'

export const userService = {
  list: (params: UserDtoParams): Promise<PaginatedResponse<User>> =>
    api.get('/admin/users', { params }).then((r) => r.data),
  listAll: (): Promise<User[]> =>
    api.get('/admin/users', { params: { limit: 1000 } }).then((r) => r.data.data ?? r.data),
  getOne: (id: string): Promise<User | null> =>
    api.get(`/admin/users/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: UserDataDto): Promise<User> =>
    api.post('/admin/users', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<UserDataDto> }): Promise<User> =>
    api.patch(`/admin/users/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  resetPassword: (payload: { id: string; newPassword: string }): Promise<void> =>
    api.post(`/admin/users/${payload.id}/reset-password`, { newPassword: payload.newPassword }).then(() => undefined),
}
