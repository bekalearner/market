import type { BannerDtoParams } from '../types'

export const bannerKeys = {
  key: () => ['admin-banners'] as const,
  list: (params?: BannerDtoParams) => [...bannerKeys.key(), 'list', params] as const,
}
