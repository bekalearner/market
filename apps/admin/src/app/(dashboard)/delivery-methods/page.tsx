'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { DeliveryMethod } from '@/entities/delivery-method'
import { deliveryMethodParams, useDeliveryMethodListOptions, useDeliveryMethodDelete, deliveryMethodKeys, deliveryMethodColumns, deliveryMethodService, DeliveryMethodMobileCard } from '@/entities/delivery-method'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

const DeliveryMethodFilter = lazy(() => import('@/features/delivery-method-filter'))

export default function DeliveryMethodsPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = useDeliveryMethodListOptions()
  const { mutate: remove } = useDeliveryMethodDelete()

  const handleSuccess = () => {
    ref.current?.refreshList()
    queryClient.invalidateQueries({ queryKey: deliveryMethodKeys.key() })
  }

  const actionColumn: ColumnDef<DeliveryMethod, unknown> = {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/delivery-methods/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { handleSuccess(); toast.success('Метод доставки удалён') } })}
        deleteTitle="Удалить метод доставки?"
      />
    ),
  }

  return (
    <Page
      title="Методы доставки"
      actions={
        <Button asChild>
          <Link href="/delivery-methods/new"><Plus className="h-4 w-4" /> Добавить</Link>
        </Button>
      }
    >
      <ListLoader ref={ref} params={deliveryMethodParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <Suspense fallback={null}>
                <DeliveryMethodFilter params={params} onFilter={handleFilter} />
              </Suspense>
            </FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={[...deliveryMethodColumns(), actionColumn]}
                selectable
                renderCard={(item) => (
                    <DeliveryMethodMobileCard
                      item={item as DeliveryMethod}
                      onEdit={() => router.push(`/delivery-methods/${(item as DeliveryMethod).id}/edit`)}
                      onDelete={() => remove((item as DeliveryMethod).id, { onSuccess: () => { handleSuccess(); toast.success('Способ доставки удалён') } })}
                    />
                  )}
                onRowClick={(row: { id: string }) => router.push(`/delivery-methods/${row.id}/edit`)}
                toolbar={(ids) => (
                  <BatchDeleteButton ids={ids} onDelete={(id) => deliveryMethodService.remove(id)} entityName="методов" onSuccess={handleSuccess} />
                )}
              />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
