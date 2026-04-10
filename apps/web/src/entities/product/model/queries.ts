import { useQuery } from '@tanstack/react-query'
import { productService } from '../api/service'
import { productKeys } from './keys'
import type { ProductListParams } from '../types'

export function useHomepageQuery() {
  return useQuery({ queryKey: productKeys.homepage(), queryFn: productService.getHomepage })
}

export function useProductListQuery(params: ProductListParams, enabled = true) {
  return useQuery({ queryKey: productKeys.list(params), queryFn: () => productService.getList(params), enabled })
}

export function useProductByIdQuery(id: string, enabled = true) {
  return useQuery({ queryKey: productKeys.byId(id), queryFn: () => productService.getById(id), enabled })
}

export function useProductSearchQuery(params: { q: string; page?: number; limit?: number }, enabled = true) {
  return useQuery({ queryKey: productKeys.search(params), queryFn: () => productService.search(params), enabled: enabled && !!params.q })
}
