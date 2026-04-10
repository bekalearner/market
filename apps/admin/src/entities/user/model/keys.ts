import type { UserDtoParams } from '../types'

export const userKeys = {
  key: () => ['admin-users'] as const,
  list: (params: UserDtoParams) => [...userKeys.key(), 'list', params] as const,
}
