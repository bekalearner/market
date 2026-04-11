import { createCrudService } from '@/shared/lib/crud'
import type { AttributeGroup, AttributeGroupDataDto } from '../types'

export const attributeGroupService = {
  ...createCrudService<AttributeGroup, AttributeGroupDataDto>('/admin/spec-groups'),
}
