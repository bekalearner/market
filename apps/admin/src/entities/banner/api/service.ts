import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Banner, BannerDataDto, BannerDtoParams } from '../types'

export const bannerService = {
  list: (params: BannerDtoParams): Promise<PaginatedResponse<Banner>> =>
    api.get('/admin/banners', { params }).then((r) => r.data),
  listAll: (): Promise<Banner[]> =>
    api.get('/admin/banners', { params: { limit: 1000 } }).then((r) => r.data.data ?? r.data),
  getOne: (id: string): Promise<Banner | null> =>
    api.get(`/admin/banners/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: BannerDataDto): Promise<Banner> =>
    api.post('/admin/banners', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<BannerDataDto> }): Promise<Banner> =>
    api.patch(`/admin/banners/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/banners/${id}`).then(() => undefined),
  reorder: (items: { id: string; sortOrder: number }[]): Promise<void> =>
    api.patch('/admin/banners/reorder', { items }).then(() => undefined),
}
