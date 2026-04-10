'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { Order } from '@/entities/order'
import { orderParams, useOrderListOptions, orderColumns, OrderMobileCard } from '@/entities/order'
import { DataTable } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

const OrderFilter = lazy(() => import('@/features/order-filter'))

export default function OrdersPage() {
  const ref = useRef<ListLoaderExpose>(null)
  const router = useRouter()
  const listOptions = useOrderListOptions()

  return (
    <Page title="Заказы">
      <ListLoader ref={ref} params={orderParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper><Suspense fallback={null}><OrderFilter params={params} onFilter={handleFilter} /></Suspense></FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[88px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={orderColumns()}
                onRowClick={(row) => router.push(`/orders/${(row as Order).id}`)}
                renderCard={(item) => <OrderMobileCard item={item as Order} />}
              />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
