'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { PaymentMethod } from '@/entities/payment-method'
import { paymentMethodParams, usePaymentMethodListOptions, usePaymentMethodDelete, paymentMethodKeys, paymentMethodColumns, paymentMethodService, PaymentMethodMobileCard } from '@/entities/payment-method'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

const PaymentMethodFilter = lazy(() => import('@/features/payment-method-filter'))

export default function PaymentMethodsPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = usePaymentMethodListOptions()
  const { mutate: remove } = usePaymentMethodDelete()

  const handleSuccess = () => {
    ref.current?.refreshList()
    queryClient.invalidateQueries({ queryKey: paymentMethodKeys.key() })
  }

  const actionColumn: ColumnDef<PaymentMethod, unknown> = {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/payment-methods/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { handleSuccess(); toast.success('Метод оплаты удалён') } })}
        deleteTitle="Удалить метод оплаты?"
      />
    ),
  }

  return (
    <Page
      title="Методы оплаты"
      actions={
        <Button asChild>
          <Link href="/payment-methods/new"><Plus className="h-4 w-4" /> Добавить</Link>
        </Button>
      }
    >
      <ListLoader ref={ref} params={paymentMethodParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <Suspense fallback={null}>
                <PaymentMethodFilter params={params} onFilter={handleFilter} />
              </Suspense>
            </FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={[...paymentMethodColumns(), actionColumn]}
                selectable
                renderCard={(item) => (
                    <PaymentMethodMobileCard
                      item={item as PaymentMethod}
                      onEdit={() => router.push(`/payment-methods/${(item as PaymentMethod).id}/edit`)}
                      onDelete={() => remove((item as PaymentMethod).id, { onSuccess: () => { handleSuccess(); toast.success('Способ оплаты удалён') } })}
                    />
                  )}
                onRowClick={(row: { id: string }) => router.push(`/payment-methods/${row.id}/edit`)}
                toolbar={(ids) => (
                  <BatchDeleteButton ids={ids} onDelete={(id) => paymentMethodService.remove(id)} entityName="методов" onSuccess={handleSuccess} />
                )}
              />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
