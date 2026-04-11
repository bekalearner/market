'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { ProductListItem } from '@/entities/product'
import { productParams, useProductListOptions, useProductDelete, productColumns, productService, ProductMobileCard } from '@/entities/product'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import Link from 'next/link'

const ProductFilter = lazy(() => import('@/features/product-filter'))

export default function ProductsPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const listOptions = useProductListOptions()
  const { mutate: remove } = useProductDelete()

  const actionColumn: ColumnDef<ProductListItem, unknown> = {
    id: 'actions', header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/products/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { ref.current?.refreshList(); toast.success('Товар удалён') } })}
        deleteTitle="Удалить товар?"
      />
    ),
  }

  return (
    <Page title="Товары" actions={<Button asChild><Link href="/products/new"><Plus className="h-4 w-4" /> Добавить</Link></Button>}>
      <ListLoader ref={ref} params={productParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper><Suspense fallback={null}><ProductFilter params={params} onFilter={handleFilter} /></Suspense></FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={[...productColumns(), actionColumn]}
                selectable
                onRowClick={(row) => router.push(`/products/${(row as ProductListItem).id}/edit`)}
                renderCard={(item) => (
                  <ProductMobileCard
                    item={item as ProductListItem}
                    onEdit={() => router.push(`/products/${(item as ProductListItem).id}/edit`)}
                    onDelete={() => remove((item as ProductListItem).id, { onSuccess: () => { ref.current?.refreshList(); toast.success('Товар удалён') } })}
                  />
                )}
                toolbar={(ids) => <BatchDeleteButton ids={ids} onDelete={(id) => productService.remove(id)} entityName="товаров" onSuccess={() => ref.current?.refreshList()} />}
              />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
