export type Nullable<T> = T | null

export type DateIso = string

export type ID = { id: string }

export type PaginationParams = {
  page?: number
  limit?: number
}

export type PaginatedResponse<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export type FormEmits = {
  onSuccess: () => void
  onClose: () => void
}

export type FilterEmits<T> = {
  onFilter: (params: T) => void
}

export type SelectOption<T = string> = {
  label: string
  value: T
}
