import { useMutation, useQueryClient } from '@tanstack/react-query'
import { faqService } from '../api/service'
import { faqKeys } from './keys'

export const useFaqAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: faqService.add, onSuccess: () => qc.invalidateQueries({ queryKey: faqKeys.key() }) })
}
export const useFaqEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: faqService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: faqKeys.key() }) })
}
export const useFaqDelete = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: faqService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: faqKeys.key() }) })
}
