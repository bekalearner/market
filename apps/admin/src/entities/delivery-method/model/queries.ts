import { useQuery } from '@tanstack/react-query'
import { deliveryMethodService } from '../api/service'
import { deliveryMethodKeys } from './keys'

export const useDeliveryMethodListOptions = () => ({
  queryKeyFn: deliveryMethodKeys.list,
  queryFn: deliveryMethodService.list,
})

export function useDeliveryMethodListQuery() {
  return useQuery({
    queryKey: [...deliveryMethodKeys.key(), 'all'],
    queryFn: deliveryMethodService.listAll,
  })
}
