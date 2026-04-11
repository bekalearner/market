import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import type { PaginatedResponse } from '@/shared/api/_common'

/**
 * Creates standard CRUD service methods for an admin API endpoint.
 *
 * Usage:
 * ```ts
 * export const bannerService = {
 *   ...createCrudService<Banner, BannerDataDto>('/admin/banners'),
 *   reorder: (items) => api.patch(...), // extra methods via spread
 * }
 * ```
 */
export function createCrudService<TEntity, TData>(endpoint: string) {
  const unwrap = (r: { data: unknown }) => {
    const d = r.data as Record<string, unknown>
    return d.data ?? d
  }

  return {
    list: (params: Record<string, unknown>): Promise<PaginatedResponse<TEntity>> =>
      api.get(endpoint, { params }).then((r) => r.data),

    listAll: (): Promise<TEntity[]> =>
      api.get(endpoint, { params: { limit: 200 } }).then((r) => {
        const d = unwrap(r)
        return Array.isArray(d) ? d : (d as Record<string, unknown>).items ?? []
      }) as Promise<TEntity[]>,

    getOne: (id: string): Promise<TEntity | null> =>
      api.get(`${endpoint}/${id}`).then(unwrap) as Promise<TEntity | null>,

    add: (data: TData): Promise<TEntity> =>
      api.post(endpoint, data).then(unwrap) as Promise<TEntity>,

    edit: (payload: { id: string; data: Partial<TData> }): Promise<TEntity> =>
      api.patch(`${endpoint}/${payload.id}`, payload.data).then(unwrap) as Promise<TEntity>,

    remove: (id: string): Promise<void> =>
      api.delete(`${endpoint}/${id}`).then(() => undefined),
  }
}

/**
 * One-liner mutation hook that invalidates the entity cache on success.
 *
 * Usage:
 * ```ts
 * export const useBannerAdd = () => useCrudMutation(bannerService.add, bannerKeys.key())
 * ```
 */
export function useCrudMutation<TData = void, TResponse = unknown>(
  mutationFn: (variables: TData) => Promise<TResponse>,
  invalidateKey: readonly unknown[],
) {
  const qc = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: invalidateKey }) })
}
