'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { PromoCode } from '@/entities/promo-code'
import { promoCodeParams, usePromoCodeListOptions, usePromoCodeDelete, promoCodeKeys, promoCodeColumns, promoCodeService, PromoCodeMobileCard } from '@/entities/promo-code'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

export default function PromoCodesPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = usePromoCodeListOptions()
  const { mutate: remove } = usePromoCodeDelete()

  const handleSuccess = () => { ref.current?.refreshList(); queryClient.invalidateQueries({ queryKey: promoCodeKeys.key() }) }

  const actionColumn: ColumnDef<PromoCode, unknown> = {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/promotions/promo-codes/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { ref.current?.refreshList(); toast.success('Промокод удалён') } })}
        deleteTitle="Удалить промокод?"
      />
    ),
  }

  return (
    <Page
      title="Промокоды"
      actions={
        <Button asChild>
          <Link href="/promotions/promo-codes/new"><Plus className="h-4 w-4" /> Добавить</Link>
        </Button>
      }
    >
      <ListLoader ref={ref} params={promoCodeParams()} options={listOptions}>
        {({ data, isLoading }) => isLoading ? <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div> : (
          <DataTable
            data={data?.data ?? []}
            columns={[...promoCodeColumns(), actionColumn]}
            selectable
            renderCard={(item) => (
                <PromoCodeMobileCard
                  item={item as PromoCode}
                  onEdit={() => router.push(`/promotions/promo-codes/${(item as PromoCode).id}/edit`)}
                  onDelete={() => remove((item as PromoCode).id, { onSuccess: () => { ref.current?.refreshList(); toast.success('Промокод удалён') } })}
                />
              )}
            onRowClick={(row: { id: string }) => router.push(`/promotions/promo-codes/${row.id}/edit`)}
            toolbar={(ids) => (
              <BatchDeleteButton ids={ids} onDelete={(id) => promoCodeService.remove(id)} entityName="промокодов" onSuccess={() => { ref.current?.refreshList(); toast.success(`Удалено: ${ids.length}`) }} />
            )}
          />
        )}
      </ListLoader>
    </Page>
  )
}
