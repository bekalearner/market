import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { Order, OrderItem, OrderStatus } from '@market/shared-types'
export type { Order, OrderItem, OrderStatus }
export { OrderStatus as OrderStatusEnum } from '@market/shared-types'

export type OrderDtoParams = {
  search: string
  status: Nullable<string>
  dateFrom: string
  dateTo: string
  sort: Nullable<string>
} & PaginationParams
