import { api } from '@/shared/api/client'
import type { Category, CategoryDataDto } from '../types'

export const categoryService = {
  list: (params?: { search?: string }): Promise<Category[]> =>
    api.get('/admin/categories', { params }).then((r) => r.data.data ?? r.data),
  add: (data: CategoryDataDto): Promise<Category> =>
    api.post('/admin/categories', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<CategoryDataDto> }): Promise<Category> =>
    api.patch(`/admin/categories/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/categories/${id}`).then(() => undefined),
  reorder: (items: { id: string; sortOrder: number }[]): Promise<void> =>
    api.patch('/admin/categories/reorder', { items }).then(() => undefined),
  getSpecGroups: (categoryId: string) =>
    api.get(`/admin/categories/${categoryId}/spec-groups`).then((r) => r.data.data ?? r.data),
  syncSpecGroups: (categoryId: string, groups: { attributeGroupId: string; sortOrder: number }[]) =>
    api.put(`/admin/categories/${categoryId}/spec-groups`, { groups }).then((r) => r.data.data ?? r.data),
}
