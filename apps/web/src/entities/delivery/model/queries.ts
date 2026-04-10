import { useQuery } from '@tanstack/react-query'
import { deliveryService } from '../api/service'
import { deliveryKeys } from './keys'

export function useDeliveryListQuery() {
  return useQuery({ queryKey: deliveryKeys.list(), queryFn: deliveryService.getList })
}
