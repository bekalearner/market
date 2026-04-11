'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Image as ImageIcon } from 'lucide-react'
import type { Banner } from '@/entities/banner'
import { Badge } from '@/shared/ui/shadcn/badge'
import { bannerParams, useBannerListOptions, useBannerDelete, bannerKeys, bannerColumns, bannerService, BannerMobileCard } from '@/entities/banner'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

const BannerFilter = lazy(() => import('@/features/banner-filter'))

export default function BannersPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = useBannerListOptions()
  const { mutate: remove } = useBannerDelete()

  const handleSuccess = () => {
    ref.current?.refreshList()
    queryClient.invalidateQueries({ queryKey: bannerKeys.key() })
  }

  const actionColumn: ColumnDef<Banner, unknown> = {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/banners/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { handleSuccess(); toast.success('Баннер удалён') } })}
        deleteTitle="Удалить баннер?"
      />
    ),
  }

  return (
    <Page
      title="Баннеры"
      actions={
        <Button asChild>
          <Link href="/banners/new"><Plus className="h-4 w-4" /> Добавить</Link>
        </Button>
      }
    >
      <ListLoader ref={ref} params={bannerParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <Suspense fallback={null}>
                <BannerFilter params={params} onFilter={handleFilter} />
              </Suspense>
            </FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={[...bannerColumns(), actionColumn]}
                selectable
                renderCard={(item) => (
                    <BannerMobileCard
                      item={item as Banner}
                      onEdit={() => router.push(`/banners/${(item as Banner).id}/edit`)}
                      onDelete={() => remove((item as Banner).id, { onSuccess: () => { handleSuccess(); toast.success('Баннер удалён') } })}
                    />
                  )}
                onRowClick={(row: { id: string }) => router.push(`/banners/${row.id}/edit`)}
                toolbar={(ids) => (
                  <BatchDeleteButton ids={ids} onDelete={(id) => bannerService.remove(id)} entityName="баннеров" onSuccess={handleSuccess} />
                )}
              />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
