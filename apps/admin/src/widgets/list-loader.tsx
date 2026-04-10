'use client'

import {
  useState,
  useCallback,
  useImperativeHandle,
  useRef,
  forwardRef,
  type ReactNode,
  type Ref,
} from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import type { PaginationParams, PaginatedResponse } from '@/shared/api/_common'
import { DataPagination } from '@/shared/ui/data'

export type ListLoaderExpose = {
  refreshList: () => void
  resetPagination: () => void
}

type ListLoaderProps<TParams extends PaginationParams, TData> = {
  params: TParams
  options: {
    queryKeyFn: (params: TParams) => readonly unknown[]
    queryFn: (params: TParams) => Promise<PaginatedResponse<TData>>
  }
  children: (ctx: {
    params: TParams
    data: PaginatedResponse<TData> | undefined
    isLoading: boolean
    handleFilter: (newParams: Partial<TParams>) => void
  }) => ReactNode
}

function readUrlParams<TParams extends PaginationParams>(
  searchParams: URLSearchParams,
  defaults: TParams,
): TParams {
  const result = { ...defaults } as Record<string, unknown>

  for (const key of Object.keys(defaults)) {
    const val = searchParams.get(key)
    if (val === null) continue

    const def = (defaults as Record<string, unknown>)[key]
    if (typeof def === 'number') result[key] = Number(val) || def
    else if (typeof def === 'boolean') result[key] = val === 'true'
    else if (def === null) result[key] = val || null
    else result[key] = val
  }

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('market-page-size')
    if (saved && !searchParams.has('limit')) result.limit = Number(saved)
  }

  return result as TParams
}

function buildQueryString<TParams extends PaginationParams>(
  params: TParams,
  defaults: TParams,
): string {
  const sp = new URLSearchParams()
  for (const [key, value] of Object.entries(params) as [string, unknown][]) {
    if (value === null || value === undefined || value === '') continue
    if (key === 'limit') continue
    const def = (defaults as Record<string, unknown>)[key]
    if (def !== null && def !== undefined && `${value}` === `${def}`) continue
    sp.set(key, `${value}`)
  }
  return sp.toString()
}

function ListLoaderInner<TParams extends PaginationParams, TData>(
  { params: defaultParams, options, children }: ListLoaderProps<TParams, TData>,
  ref: Ref<ListLoaderExpose>,
) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  // Initialize from URL once. After that, state is source of truth.
  const [params, setParams] = useState<TParams>(() =>
    readUrlParams(searchParams, defaultParams),
  )

  // Track if we caused the URL change to avoid circular updates
  const isOwnUpdate = useRef(false)

  const pushToUrl = useCallback((next: TParams) => {
    const qs = buildQueryString(next, defaultParams)
    const url = qs ? `${pathname}?${qs}` : pathname
    isOwnUpdate.current = true
    router.replace(url, { scroll: false })
  }, [pathname, router, defaultParams])

  const { data, isLoading, refetch } = useQuery({
    queryKey: options.queryKeyFn(params),
    queryFn: () => options.queryFn(params),
    placeholderData: keepPreviousData,
  })

  const handleFilter = useCallback((newParams: Partial<TParams>) => {
    const next = { ...params, ...newParams, page: 1 } as TParams
    setParams(next)
    pushToUrl(next)
  }, [params, pushToUrl])

  const handlePageChange = useCallback((page: number) => {
    const next = { ...params, page } as TParams
    setParams(next)
    pushToUrl(next)
  }, [params, pushToUrl])

  const handleLimitChange = useCallback((limit: number) => {
    const next = { ...params, limit, page: 1 } as TParams
    setParams(next)
    pushToUrl(next)
    try { localStorage.setItem('market-page-size', String(limit)) } catch {}
  }, [params, pushToUrl])

  useImperativeHandle(ref, () => ({
    refreshList: () => { refetch() },
    resetPagination: () => {
      const next = { ...params, page: 1 } as TParams
      setParams(next)
      pushToUrl(next)
    },
  }))

  return (
    <>
      {children({ params, data, isLoading, handleFilter })}
      {data?.meta && (
        <DataPagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          limit={params.limit ?? 20}
          total={data.meta.total}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      )}
    </>
  )
}

export const ListLoader = forwardRef(ListLoaderInner) as <
  TParams extends PaginationParams,
  TData,
>(
  props: ListLoaderProps<TParams, TData> & { ref?: Ref<ListLoaderExpose> },
) => ReactNode
