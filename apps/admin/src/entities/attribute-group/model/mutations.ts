import { useMutation, useQueryClient } from '@tanstack/react-query'
import { attributeGroupService } from '../api/service'
import { attributeGroupKeys } from './keys'

export const useAttributeGroupAdd = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: attributeGroupService.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: attributeGroupKeys.key() }),
  })
}

export const useAttributeGroupEdit = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: attributeGroupService.edit,
    onSuccess: () => qc.invalidateQueries({ queryKey: attributeGroupKeys.key() }),
  })
}

export const useAttributeGroupDelete = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: attributeGroupService.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: attributeGroupKeys.key() }),
  })
}
