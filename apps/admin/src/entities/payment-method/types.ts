import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { PaymentMethod } from '@market/shared-types'
export type { PaymentMethod }

export type PaymentMethodDtoParams = {
  search: string
  isActive: Nullable<boolean>
  sort: Nullable<string>
} & PaginationParams

export type PaymentMethodDataDto = {
  name: string
  description: string
  icon: string
  sortOrder: number
  isActive: boolean
}
