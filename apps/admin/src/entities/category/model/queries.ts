import { useQuery } from '@tanstack/react-query'
import { categoryService } from '../api/service'
import { categoryKeys } from './keys'
import { buildCategoryTree } from './utils'

/** Returns flat list from API, builds tree on client */
export function useCategoryListQuery() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: () => categoryService.list(),
    select: buildCategoryTree,
  })
}

/** Returns raw flat list (for selects, lookups) */
export function useCategoryFlatQuery() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: () => categoryService.list(),
  })
}
