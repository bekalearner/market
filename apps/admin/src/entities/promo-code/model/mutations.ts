import { useMutation, useQueryClient } from '@tanstack/react-query'
import { promoCodeService } from '../api/service'
import { promoCodeKeys } from './keys'

export const usePromoCodeAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: promoCodeService.add, onSuccess: () => qc.invalidateQueries({ queryKey: promoCodeKeys.key() }) })
}
export const usePromoCodeEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: promoCodeService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: promoCodeKeys.key() }) })
}
export const usePromoCodeDelete = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: promoCodeService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: promoCodeKeys.key() }) })
}
