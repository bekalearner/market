export type { Nullable, DateIso, ID, PaginationParams, PaginatedResponse, SelectOption } from '@market/shared-types'

export type FormEmits = {
  onSuccess: () => void
  onClose: () => void
}

export type FilterEmits<T> = {
  onFilter: (params: T) => void
}
