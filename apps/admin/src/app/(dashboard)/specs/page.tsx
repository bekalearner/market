'use client'

import { lazy, Suspense, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import type { AttributeGroup } from '@/entities/attribute-group'
import { attributeGroupParams, useAttributeGroupListOptions, useAttributeGroupDelete, attributeGroupKeys, attributeGroupService, attributeGroupColumns, AttributeGroupMobileCard } from '@/entities/attribute-group'
import { DataTable, BatchDeleteButton, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { Input } from '@/shared/ui/shadcn/input'
import Link from 'next/link'

export default function AttributeGroupsPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const queryClient = useQueryClient()
  const listOptions = useAttributeGroupListOptions()
  const { mutate: remove } = useAttributeGroupDelete()

  const handleSuccess = () => {
    ref.current?.refreshList()
    queryClient.invalidateQueries({ queryKey: attributeGroupKeys.key() })
  }

  const actionColumn: ColumnDef<AttributeGroup, unknown> = {
    id: 'actions', header: '',
    cell: ({ row }) => (
      <RowActions
        onEdit={() => router.push(`/specs/${row.original.id}/edit`)}
        onDelete={() => remove(row.original.id, { onSuccess: () => { handleSuccess(); toast.success('Характеристика удалена') } })}
        deleteTitle="Удалить характеристику?"
      />
    ),
  }

  return (
    <Page title="Характеристики" actions={<Button asChild><Link href="/specs/new"><Plus className="h-4 w-4" /> Добавить</Link></Button>}>
      <ListLoader ref={ref} params={attributeGroupParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <form onSubmit={(e) => { e.preventDefault(); handleFilter(params) }} className="flex items-end gap-3">
                <div className="flex-1 min-w-[180px]">
                  <Input placeholder="Поиск по названию..." value={params.search} onChange={(e) => handleFilter({ ...params, search: e.target.value })} />
                </div>
                <Button type="submit">Поиск</Button>
              </form>
            </FilterWrapper>
            {isLoading ? <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div> : (
              <DataTable data={data?.data ?? []} columns={[...attributeGroupColumns(), actionColumn]} selectable renderCard={(item) => (
                  <AttributeGroupMobileCard
                    item={item as (AttributeGroup & { categoriesCount?: number })}
                    onEdit={() => router.push(`/specs/${(item as AttributeGroup).id}/edit`)}
                    onDelete={() => remove((item as AttributeGroup).id, { onSuccess: () => { handleSuccess(); toast.success('Характеристика удалена') } })}
                  />
                )} onRowClick={(row: { id: string }) => router.push(`/specs/${row.id}/edit`)}
                toolbar={(ids) => <BatchDeleteButton ids={ids} onDelete={(id) => attributeGroupService.remove(id)} entityName="характеристик" onSuccess={handleSuccess} />} />
            )}
          </>
        )}
      </ListLoader>
    </Page>
  )
}
