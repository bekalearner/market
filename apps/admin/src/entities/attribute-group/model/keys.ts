import type { AttributeGroupDtoParams } from '../types'

export const attributeGroupKeys = {
  key: () => ['admin-attribute-groups'] as const,
  list: (params?: AttributeGroupDtoParams) => [...attributeGroupKeys.key(), 'list', params] as const,
  all: () => [...attributeGroupKeys.key(), 'all'] as const,
}
