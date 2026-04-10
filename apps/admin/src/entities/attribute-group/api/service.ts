import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'
import type { AttributeGroup, AttributeGroupDataDto, AttributeGroupDtoParams } from '../types'

export const attributeGroupService = {
  list: (params: AttributeGroupDtoParams): Promise<PaginatedResponse<AttributeGroup>> =>
    api.get('/admin/attribute-groups', { params }).then((r) => r.data),
  listAll: (): Promise<AttributeGroup[]> =>
    api.get('/admin/attribute-groups', { params: { limit: 200 } }).then((r) => {
      const d = r.data.data ?? r.data
      return Array.isArray(d) ? d : d.items ?? []
    }),
  getOne: (id: string): Promise<AttributeGroup | null> =>
    api.get(`/admin/attribute-groups/${id}`).then((r) => r.data.data ?? r.data),
  add: (data: AttributeGroupDataDto): Promise<AttributeGroup> =>
    api.post('/admin/attribute-groups', data).then((r) => r.data.data ?? r.data),
  edit: (payload: { id: string; data: Partial<AttributeGroupDataDto> }): Promise<AttributeGroup> =>
    api.patch(`/admin/attribute-groups/${payload.id}`, payload.data).then((r) => r.data.data ?? r.data),
  remove: (id: string): Promise<void> =>
    api.delete(`/admin/attribute-groups/${id}`).then(() => undefined),
}
