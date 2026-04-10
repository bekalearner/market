import { api } from '@/shared/api/client'
import type { Banner } from '../types'

export const bannerService = {
  getList: (type?: string): Promise<Banner[]> =>
    api.get('/banners', { params: type ? { type } : undefined }).then((r) => r.data.data ?? r.data),
}
