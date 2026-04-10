import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '../api/service'
import { dashboardKeys } from './keys'

export function useDashboardQuery() {
  return useQuery({
    queryKey: dashboardKeys.get(),
    queryFn: dashboardService.get,
  })
}
