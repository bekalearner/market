import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { Banner } from '@market/shared-types'
export type { Banner }

export type BannerDtoParams = {
  search: string
  type: Nullable<string>
  sort: Nullable<string>
} & PaginationParams

export type BannerDataDto = {
  title: string
  subtitle: string
  imageUrl: string
  imageMobile: string
  linkUrl: string
  buttonText: string
  type: string
  sortOrder: number
  isActive: boolean
  startsAt: Nullable<string>
  endsAt: Nullable<string>
}
