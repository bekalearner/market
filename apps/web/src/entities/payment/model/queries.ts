import { useQuery } from '@tanstack/react-query'
import { paymentService } from '../api/service'
import { paymentKeys } from './keys'

export function usePaymentListQuery() {
  return useQuery({ queryKey: paymentKeys.list(), queryFn: paymentService.getList })
}
