import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { DeliveryMethod } from '@market/shared-types'
export type { DeliveryMethod }

export type DeliveryMethodDtoParams = {
  search: string
  isActive: Nullable<boolean>
  sort: Nullable<string>
} & PaginationParams

export type DeliveryMethodDataDto = {
  name: string
  description: string
  price: number
  freeFrom: Nullable<number>
  requiresAddress: boolean
  sortOrder: number
  isActive: boolean
}
