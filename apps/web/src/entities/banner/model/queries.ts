import { useQuery } from '@tanstack/react-query'
import { bannerService } from '../api/service'
import { bannerKeys } from './keys'

export function useBannerListQuery(type?: string) {
  return useQuery({ queryKey: bannerKeys.list(type), queryFn: () => bannerService.getList(type) })
}
