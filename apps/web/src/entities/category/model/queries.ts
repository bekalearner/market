import { useQuery } from '@tanstack/react-query'
import { categoryService } from '../api/service'
import { categoryKeys } from './keys'

export function useCategoryTreeQuery() {
  return useQuery({ queryKey: categoryKeys.tree(), queryFn: categoryService.getTree })
}

export function useCategoryBySlugQuery(slug: string, enabled = true) {
  return useQuery({ queryKey: categoryKeys.bySlug(slug), queryFn: () => categoryService.getBySlug(slug), enabled })
}
