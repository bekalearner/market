import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { Category, CategoryDataDto } from '../types'

export const categoryDefaultValues = (dto: Nullable<Category>): CategoryDataDto => ({
  name: dto?.name ?? '',
  slug: dto?.slug ?? '',
  parentId: dto?.parentId ?? null,
  description: dto?.description ?? '',
  icon: dto?.icon ?? '',
  image: dto?.image ?? '',
  sortOrder: dto?.sortOrder ?? 0,
  isActive: dto?.isActive ?? true,
  meta: {
    title: dto?.meta?.title ?? '',
    description: dto?.meta?.description ?? '',
  },
})

export function categoryFormSchema() {
  return z.object({
    name: $rules.requiredStr(),
    slug: $rules.str(),
    parentId: $rules.id(),
    description: $rules.str(),
    icon: $rules.str(),
    image: $rules.str(),
    sortOrder: z.coerce.number().min(0),
    isActive: $rules.bool(),
    meta: z.object({
      title: $rules.str(),
      description: $rules.str(),
    }),
  })
}

/** Build tree from flat list O(n) */
export function buildCategoryTree(flat: Category[]): Category[] {
  const map = new Map<string, Category>()
  const roots: Category[] = []

  for (const cat of flat) {
    map.set(cat.id, { ...cat, children: [] })
  }

  for (const cat of map.values()) {
    if (cat.parentId && map.has(cat.parentId)) {
      map.get(cat.parentId)!.children.push(cat)
    } else {
      roots.push(cat)
    }
  }

  return roots
}
