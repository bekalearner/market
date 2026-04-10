import { useQuery } from '@tanstack/react-query'
import { orderService } from '../api/service'
import { orderKeys } from './keys'

export const useOrderListOptions = () => ({
  queryKeyFn: orderKeys.list,
  queryFn: orderService.list,
})

export function useOrderGetOneQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: orderKeys.getOne(id),
    queryFn: () => orderService.getOne(id),
    enabled,
  })
}
