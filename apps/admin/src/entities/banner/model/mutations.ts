import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bannerService } from '../api/service'
import { bannerKeys } from './keys'

export const useBannerAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: bannerService.add, onSuccess: () => qc.invalidateQueries({ queryKey: bannerKeys.key() }) })
}
export const useBannerEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: bannerService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: bannerKeys.key() }) })
}
export const useBannerDelete = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: bannerService.remove, onSuccess: () => qc.invalidateQueries({ queryKey: bannerKeys.key() }) })
}
export const useBannerReorder = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: bannerService.reorder, onSuccess: () => qc.invalidateQueries({ queryKey: bannerKeys.key() }) })
}
