import { api } from '@/shared/api/client'
import type { Order, CreateOrderDto } from '../types'

export const orderService = {
  create: (data: CreateOrderDto): Promise<Order> =>
    api.post('/orders', data).then((r) => r.data.data ?? r.data),
  checkStatus: (orderNumber: string, phone: string): Promise<Order> =>
    api.get(`/orders/${orderNumber}/status`, { params: { phone } }).then((r) => r.data.data ?? r.data),
}
