import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { PromoCode, PromoCodeDtoParams, PromoCodeDataDto } from '../types'

export const promoCodeService = {
  list: (params: PromoCodeDtoParams): Promise<PaginatedResponse<PromoCode>> =>
    api.get('/admin/promo-codes', { params }).then((r) => r.data),
  getOne: (id: string): Promise<PromoCode | null> =>
    api.get(`/admin/promo-codes/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: PromoCodeDataDto): Promise<PromoCode> =>
    api.post('/admin/promo-codes', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<PromoCodeDataDto> }): Promise<PromoCode> =>
    api.patch(`/admin/promo-codes/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/promo-codes/${id}`).then(() => undefined),
}
