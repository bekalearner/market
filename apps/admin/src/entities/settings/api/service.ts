import { api } from '@/shared/api/client'
import type { StoreSettings, SettingsDataDto } from '../types'

export const settingsService = {
  get: (): Promise<StoreSettings> =>
    api.get('/admin/settings').then((r) => r.data.data ?? r.data),
  update: (data: Partial<SettingsDataDto>): Promise<StoreSettings> =>
    api.patch('/admin/settings', data).then((r) => r.data.data ?? r.data),
}
