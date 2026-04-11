import { useCrudMutation } from '@/shared/lib/crud'
import { categoryService } from '../api/service'
import { categoryKeys } from './keys'

export const useCategoryAdd = () => useCrudMutation(categoryService.add, categoryKeys.key())
export const useCategoryEdit = () => useCrudMutation(categoryService.edit, categoryKeys.key())
export const useCategoryDelete = () => useCrudMutation(categoryService.remove, categoryKeys.key())
export const useCategoryReorder = () => useCrudMutation(categoryService.reorder, categoryKeys.key())
