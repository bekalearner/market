import { createCrudService } from '@/shared/lib/crud'
import { api } from '@/shared/api/client'
import type { Banner, BannerDataDto } from '../types'

export const bannerService = {
  ...createCrudService<Banner, BannerDataDto>('/admin/banners'),
  reorder: (items: { id: string; sortOrder: number }[]): Promise<void> =>
    api.patch('/admin/banners/reorder', { items }).then(() => undefined),
}
