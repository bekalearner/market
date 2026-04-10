import type { Nullable } from '@/shared/api/_common'
import type { Category } from '@market/shared-types'
export type { Category }

export type CategoryDataDto = {
  name: string
  slug: string
  parentId: Nullable<string>
  description: string
  icon: string
  image: string
  sortOrder: number
  isActive: boolean
  meta: { title: string; description: string }
}
