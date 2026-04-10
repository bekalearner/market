import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { PaymentMethod, PaymentMethodDataDto, PaymentMethodDtoParams } from '../types'

export const paymentMethodService = {
  list: (params: PaymentMethodDtoParams): Promise<PaginatedResponse<PaymentMethod>> =>
    api.get('/admin/payment-methods', { params }).then((r) => r.data),
  listAll: (): Promise<PaymentMethod[]> =>
    api.get('/admin/payment-methods', { params: { limit: 1000 } }).then((r) => r.data.data ?? r.data),
  getOne: (id: string): Promise<PaymentMethod | null> =>
    api.get(`/admin/payment-methods/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: PaymentMethodDataDto): Promise<PaymentMethod> =>
    api.post('/admin/payment-methods', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<PaymentMethodDataDto> }): Promise<PaymentMethod> =>
    api.patch(`/admin/payment-methods/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/payment-methods/${id}`).then(() => undefined),
}
