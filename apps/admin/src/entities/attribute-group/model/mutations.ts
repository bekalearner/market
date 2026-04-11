import { useCrudMutation } from '@/shared/lib/crud'
import { attributeGroupService } from '../api/service'
import { attributeGroupKeys } from './keys'

export const useAttributeGroupAdd = () => useCrudMutation(attributeGroupService.add, attributeGroupKeys.key())
export const useAttributeGroupEdit = () => useCrudMutation(attributeGroupService.edit, attributeGroupKeys.key())
export const useAttributeGroupDelete = () => useCrudMutation(attributeGroupService.remove, attributeGroupKeys.key())
