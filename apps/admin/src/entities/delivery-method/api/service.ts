import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { DeliveryMethod, DeliveryMethodDataDto, DeliveryMethodDtoParams } from '../types'

export const deliveryMethodService = {
  list: (params: DeliveryMethodDtoParams): Promise<PaginatedResponse<DeliveryMethod>> =>
    api.get('/admin/delivery-methods', { params }).then((r) => r.data),
  listAll: (): Promise<DeliveryMethod[]> =>
    api.get('/admin/delivery-methods', { params: { limit: 1000 } }).then((r) => r.data.data ?? r.data),
  getOne: (id: string): Promise<DeliveryMethod | null> =>
    api.get(`/admin/delivery-methods/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: DeliveryMethodDataDto): Promise<DeliveryMethod> =>
    api.post('/admin/delivery-methods', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<DeliveryMethodDataDto> }): Promise<DeliveryMethod> =>
    api.patch(`/admin/delivery-methods/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/delivery-methods/${id}`).then(() => undefined),
}
