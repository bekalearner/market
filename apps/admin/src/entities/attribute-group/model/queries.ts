import { useQuery } from '@tanstack/react-query'
import { attributeGroupService } from '../api/service'
import { attributeGroupKeys } from './keys'

export const useAttributeGroupListOptions = () => ({
  queryKeyFn: attributeGroupKeys.list,
  queryFn: attributeGroupService.list,
})

export function useAttributeGroupListQuery() {
  return useQuery({
    queryKey: [...attributeGroupKeys.key(), 'all'],
    queryFn: attributeGroupService.listAll,
  })
}
