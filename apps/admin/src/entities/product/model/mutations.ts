import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productService } from '../api/service'
import { productKeys } from './keys'

export const useProductAdd = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: productService.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.key() }),
  })
}

export const useProductEdit = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: productService.edit,
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.key() }),
  })
}

export const useProductDelete = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: productService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.key() }),
  })
}
