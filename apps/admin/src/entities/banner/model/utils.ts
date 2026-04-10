import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { Banner, BannerDataDto, BannerDtoParams } from '../types'

export const bannerParams = (): BannerDtoParams => ({
  search: '',
  type: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const bannerDefaultValues = (dto: Nullable<Banner>): BannerDataDto => ({
  title: dto?.title ?? '',
  subtitle: dto?.subtitle ?? '',
  imageUrl: dto?.imageUrl ?? '',
  imageMobile: dto?.imageMobile ?? '',
  linkUrl: dto?.linkUrl ?? '',
  buttonText: dto?.buttonText ?? '',
  type: dto?.type ?? 'HERO',
  sortOrder: dto?.sortOrder ?? 0,
  isActive: dto?.isActive ?? true,
  startsAt: dto?.startsAt ?? null,
  endsAt: dto?.endsAt ?? null,
})

export function bannerFormSchema() {
  return z.object({
    title: $rules.requiredStr(),
    subtitle: $rules.str(),
    imageUrl: $rules.requiredStr(),
    imageMobile: $rules.str(),
    linkUrl: $rules.str(),
    buttonText: $rules.str(),
    type: $rules.requiredStr(),
    sortOrder: z.coerce.number().min(0),
    isActive: $rules.bool(),
    startsAt: $rules.dateIso(),
    endsAt: $rules.dateIso(),
  })
}
