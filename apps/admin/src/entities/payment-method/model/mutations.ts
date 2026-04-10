import { useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentMethodService } from '../api/service'
import { paymentMethodKeys } from './keys'

export const usePaymentMethodAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: paymentMethodService.add, onSuccess: () => qc.invalidateQueries({ queryKey: paymentMethodKeys.key() }) })
}
export const usePaymentMethodEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: paymentMethodService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: paymentMethodKeys.key() }) })
}
export const usePaymentMethodDelete = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: paymentMethodService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: paymentMethodKeys.key() }) })
}
