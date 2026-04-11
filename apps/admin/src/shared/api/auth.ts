import { api } from './client'

export const authService = {
  me: () =>
    api.get('/admin/auth/me').then((r) => r.data.data ?? r.data),

  login: (data: { username: string; password: string }) =>
    api.post('/admin/auth/login', data).then((r) => r.data.data ?? r.data),

  changePassword: (oldPassword: string, newPassword: string) =>
    api.post('/admin/auth/change-password', { oldPassword, newPassword }).then((r) => r.data.data ?? r.data),

  updateProfile: (data: { displayName?: string; username?: string }) =>
    api.patch('/admin/auth/profile', data).then((r) => r.data.data ?? r.data),
}
