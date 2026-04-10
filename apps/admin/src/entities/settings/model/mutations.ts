import { useMutation } from '@tanstack/react-query'
import { settingsService } from '../api/service'

export const useSettingsUpdate = () => useMutation({ mutationFn: settingsService.update })
