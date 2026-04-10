import { useQuery } from '@tanstack/react-query'
import { productService } from '../api/service'
import { productKeys } from './keys'

export const useProductListOptions = () => ({
  queryKeyFn: productKeys.list,
  queryFn: productService.list,
})

export function useProductGetOneQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.getOne(id),
    queryFn: () => productService.getOne(id),
    enabled,
  })
}
