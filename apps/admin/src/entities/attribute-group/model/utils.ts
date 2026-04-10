import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { AttributeGroup, AttributeGroupDataDto, AttributeGroupDtoParams } from '../types'

export const attributeGroupParams = (): AttributeGroupDtoParams => ({
  search: '',
  page: 1,
  limit: 20,
})

export const attributeGroupDefaultValues = (dto: Nullable<AttributeGroup>): AttributeGroupDataDto => ({
  name: dto?.name ?? '',
  slug: dto?.slug ?? '',
  type: dto?.type ?? 'SELECT',
  values: dto?.values ?? [],
  unit: dto?.unit ?? null,
  filterable: dto?.filterable ?? true,
  sortOrder: dto?.sortOrder ?? 0,
})

export function attributeGroupFormSchema() {
  return z.object({
    name: $rules.requiredStr(),
    slug: $rules.str(),
    type: z.enum(['SELECT', 'BOOLEAN', 'TEXT', 'NUMBER']),
    values: z.array(z.string()),
    unit: z.string().nullable(),
    filterable: z.boolean(),
    sortOrder: z.coerce.number().min(0),
  })
}
