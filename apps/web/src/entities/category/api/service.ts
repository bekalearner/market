import { api } from '@/shared/api/client'
import type { Category } from '../types'

export const categoryService = {
  getTree: (): Promise<Category[]> => api.get('/categories').then((r) => r.data.data ?? r.data),
  getBySlug: (slug: string): Promise<Category> => api.get(`/categories/${slug}`).then((r) => r.data.data ?? r.data),
}
