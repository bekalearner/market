import { api } from '@/shared/api/client'
import type { StoreSettings } from '../types'

export const settingsService = {
  get: (): Promise<StoreSettings> =>
    api.get('/settings').then((r) => r.data.data ?? r.data),
}
