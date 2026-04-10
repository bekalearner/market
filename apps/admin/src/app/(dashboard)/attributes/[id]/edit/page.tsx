'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { attributeGroupKeys, attributeGroupService } from '@/entities/attribute-group'
import AttributeGroupSave from '@/features/attribute-group-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditAttributeGroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...attributeGroupKeys.key(), 'one', id],
    queryFn: () => attributeGroupService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Группа атрибутов не найдена</div>

  return <AttributeGroupSave entity={entity} onSuccess={() => { queryClient.invalidateQueries({ queryKey: attributeGroupKeys.key() }); router.push('/attributes') }} onCancel={() => router.push('/attributes')} />
}
