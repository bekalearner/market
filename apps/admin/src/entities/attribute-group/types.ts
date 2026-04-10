import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { AttributeGroup, AttributeType } from '@market/shared-types'
export type { AttributeGroup, AttributeType }

export type AttributeGroupDtoParams = {
  search: string
} & PaginationParams

export type AttributeGroupDataDto = {
  name: string
  slug: string
  type: AttributeType
  values: string[]
  unit: Nullable<string>
  filterable: boolean
  sortOrder: number
}
