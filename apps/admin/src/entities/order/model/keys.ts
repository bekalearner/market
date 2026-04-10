import type { OrderDtoParams } from '../types'

export const orderKeys = {
  key: () => ['admin-orders'] as const,
  list: (params: OrderDtoParams) => [...orderKeys.key(), 'list', params] as const,
  getOne: (id: string) => [...orderKeys.key(), 'getOne', id] as const,
}
