import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { StoreSettings, SettingsDataDto } from '../types'

export const settingsDefaultValues = (dto: Nullable<StoreSettings>): SettingsDataDto => ({
  storeName: dto?.storeName ?? '',
  tagline: dto?.tagline ?? '',
  phone: dto?.phone ?? '',
  whatsapp: dto?.whatsapp ?? '',
  telegram: dto?.telegram ?? '',
  email: dto?.email ?? '',
  address: dto?.address ?? '',
  workingHours: dto?.workingHours ?? '',
  instagram: dto?.instagram ?? '',
  logoUrl: dto?.logoUrl ?? '',
  faviconUrl: dto?.faviconUrl ?? '',
  primaryColor: dto?.primaryColor ?? '',
  mapLat: dto?.mapLat ?? null,
  mapLng: dto?.mapLng ?? null,
  seoTitle: dto?.seoTitle ?? '',
  seoDescription: dto?.seoDescription ?? '',
})

export function settingsFormSchema() {
  return z.object({
    storeName: $rules.requiredStr(),
    tagline: $rules.str(),
    phone: $rules.requiredStr(),
    whatsapp: $rules.str(),
    telegram: $rules.str(),
    email: $rules.email(),
    address: $rules.str(),
    workingHours: $rules.str(),
    instagram: $rules.str(),
    logoUrl: $rules.str(),
    faviconUrl: $rules.str(),
    primaryColor: $rules.str(),
    mapLat: z.coerce.number().nullable(),
    mapLng: z.coerce.number().nullable(),
    seoTitle: $rules.str(),
    seoDescription: $rules.str(),
  })
}
