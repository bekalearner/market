import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Order, OrderDtoParams } from '../types'

export const orderService = {
  list: (params: OrderDtoParams): Promise<PaginatedResponse<Order>> =>
    api.get('/admin/orders', { params }).then((r) => r.data),
  getOne: (id: string): Promise<Order> =>
    api.get(`/admin/orders/${id}`).then((r) => r.data.data ?? r.data),
  updateStatus: (payload: { id: string; status: string }): Promise<void> =>
    api.patch(`/admin/orders/${payload.id}/status`, { status: payload.status }).then(() => undefined),
  updateItems: (payload: { id: string; items: unknown[] }): Promise<void> =>
    api.patch(`/admin/orders/${payload.id}/items`, { items: payload.items }).then(() => undefined),
}
