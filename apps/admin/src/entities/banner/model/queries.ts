import { useQuery } from '@tanstack/react-query'
import { bannerService } from '../api/service'
import { bannerKeys } from './keys'

export const useBannerListOptions = () => ({
  queryKeyFn: bannerKeys.list,
  queryFn: bannerService.list,
})

export function useBannerListQuery() {
  return useQuery({
    queryKey: [...bannerKeys.key(), 'all'],
    queryFn: bannerService.listAll,
  })
}
