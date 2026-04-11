'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { Faq } from '@/entities/faq'
import { faqParams, useFaqListOptions, useFaqDelete, faqKeys, faqService, FaqMobileCard } from '@/entities/faq'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

const FaqFilter = lazy(() => import('@/features/faq-filter'))

const faqColumns = (): ColumnDef<Faq, unknown>[] => [
  { header: 'Вопрос', accessorKey: 'question', cell: ({ row }) => <span className="font-medium">{row.original.question}</span> },
  { header: 'Ответ', accessorKey: 'answer', cell: ({ row }) => <span className="text-muted-foreground text-sm line-clamp-1">{row.original.answer}</span> },
  { header: 'Статус', accessorKey: 'isActive', cell: ({ row }) => row.original.isActive ? <Badge className="bg-green-500">Активен</Badge> : <Badge variant="secondary">Скрыт</Badge> },
]

export default function FaqPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = useFaqListOptions()
  const { mutate: remove } = useFaqDelete()

  const handleSuccess = () => {
    ref.current?.refreshList()
    queryClient.invalidateQueries({ queryKey: faqKeys.key() })
  }

  const actionColumn: ColumnDef<Faq, unknown> = {
    id: 'actions', header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/faq/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { handleSuccess(); toast.success('Вопрос удалён') } })}
        deleteTitle="Удалить вопрос?"
      />
    ),
  }

  return (
    <Page title="FAQ" actions={<Button asChild><Link href="/faq/new"><Plus className="h-4 w-4" /> Добавить вопрос</Link></Button>}>
      <ListLoader ref={ref} params={faqParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <Suspense fallback={null}>
                <FaqFilter params={params} onFilter={handleFilter} />
              </Suspense>
            </FilterWrapper>
            {isLoading ? <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div> : (
              <DataTable data={data?.data ?? []} columns={[...faqColumns(), actionColumn]} selectable renderCard={(item) => (
                  <FaqMobileCard
                    item={item as Faq}
                    onEdit={() => router.push(`/faq/${(item as Faq).id}/edit`)}
                    onDelete={() => remove((item as Faq).id, { onSuccess: () => { handleSuccess(); toast.success('Вопрос удалён') } })}
                  />
                )} onRowClick={(row: { id: string }) => router.push(`/faq/${row.id}/edit`)}
                toolbar={(ids) => <BatchDeleteButton ids={ids} onDelete={(id) => faqService.remove(id)} entityName="вопросов" onSuccess={handleSuccess} />} />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
