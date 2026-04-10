import type { StoreSettings, Advantage } from '@market/shared-types'
export type { StoreSettings, Advantage }

export type SettingsDataDto = {
  storeName: string
  tagline: string
  phone: string
  whatsapp: string
  telegram: string
  email: string
  address: string
  workingHours: string
  instagram: string
  logoUrl: string
  faviconUrl: string
  primaryColor: string
  mapLat: number | null
  mapLng: number | null
  seoTitle: string
  seoDescription: string
}
