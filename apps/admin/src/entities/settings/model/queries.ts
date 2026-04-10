import { useQuery } from '@tanstack/react-query'
import { settingsService } from '../api/service'
import { settingsKeys } from './keys'

export function useSettingsQuery() {
  return useQuery({
    queryKey: settingsKeys.get(),
    queryFn: settingsService.get,
  })
}
