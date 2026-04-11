export type Nullable<T> = T | null

export type DateIso = string

export type ID = { id: string }

export type PaginationParams = {
  page?: number
  limit?: number
}

export type SelectOption<T = string> = {
  label: string
  value: T
}

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
