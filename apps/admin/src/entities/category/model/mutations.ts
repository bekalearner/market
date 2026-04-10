import { useMutation, useQueryClient } from '@tanstack/react-query'
import { categoryService } from '../api/service'
import { categoryKeys } from './keys'

export const useCategoryAdd = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoryService.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.key() }),
  })
}

export const useCategoryEdit = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoryService.edit,
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.key() }),
  })
}

export const useCategoryDelete = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoryService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.key() }),
  })
}

export const useCategoryReorder = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoryService.reorder,
    onSuccess: () => qc.invalidateQueries({ queryKey: categoryKeys.key() }),
  })
}
