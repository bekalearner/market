import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { Faq, FaqDataDto, FaqDtoParams } from '../types'

export const faqService = {
  list: (params: FaqDtoParams): Promise<PaginatedResponse<Faq>> =>
    api.get('/admin/faq', { params }).then((r) => r.data),
  listAll: (): Promise<Faq[]> =>
    api.get('/admin/faq', { params: { limit: 1000 } }).then((r) => r.data.data ?? r.data),
  getOne: (id: string): Promise<Faq | null> =>
    api.get(`/admin/faq/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: FaqDataDto): Promise<Faq> => api.post('/admin/faq', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<FaqDataDto> }): Promise<Faq> => api.patch(`/admin/faq/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> => api.delete(`/admin/faq/${id}`).then(() => undefined),
}
