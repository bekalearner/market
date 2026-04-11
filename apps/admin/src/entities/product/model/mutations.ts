import { useCrudMutation } from '@/shared/lib/crud'
import { productService } from '../api/service'
import { productKeys } from './keys'

export const useProductAdd = () => useCrudMutation(productService.add, productKeys.key())
export const useProductEdit = () => useCrudMutation(productService.edit, productKeys.key())
export const useProductDelete = () => useCrudMutation(productService.remove, productKeys.key())
