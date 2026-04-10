import { useQuery } from '@tanstack/react-query'
import { paymentMethodService } from '../api/service'
import { paymentMethodKeys } from './keys'

export const usePaymentMethodListOptions = () => ({
  queryKeyFn: paymentMethodKeys.list,
  queryFn: paymentMethodService.list,
})

export function usePaymentMethodListQuery() {
  return useQuery({
    queryKey: [...paymentMethodKeys.key(), 'all'],
    queryFn: paymentMethodService.listAll,
  })
}
