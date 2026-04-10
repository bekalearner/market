import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deliveryMethodService } from '../api/service'
import { deliveryMethodKeys } from './keys'

export const useDeliveryMethodAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: deliveryMethodService.add, onSuccess: () => qc.invalidateQueries({ queryKey: deliveryMethodKeys.key() }) })
}
export const useDeliveryMethodEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: deliveryMethodService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: deliveryMethodKeys.key() }) })
}
export const useDeliveryMethodDelete = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: deliveryMethodService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: deliveryMethodKeys.key() }) })
}
