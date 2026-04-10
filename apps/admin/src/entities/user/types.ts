import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { User, UserRole } from '@market/shared-types'
export type { User }
export type { UserRole }

export type UserDtoParams = {
  search: string
  role: Nullable<string>
  isActive: Nullable<boolean>
  sort: Nullable<string>
} & PaginationParams

export type UserDataDto = {
  username: string
  displayName: string
  password?: string
  role: string
  isActive: boolean
}
