'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { deliveryMethodKeys, deliveryMethodService } from '@/entities/delivery-method'
import DeliveryMethodSave from '@/features/delivery-method-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditDeliveryMethodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...deliveryMethodKeys.key(), 'one', id],
    queryFn: () => deliveryMethodService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Метод доставки не найден</div>

  return (
    <DeliveryMethodSave
      entity={entity}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: deliveryMethodKeys.key() })
        router.push('/delivery-methods')
      }}
      onCancel={() => router.push('/delivery-methods')}
    />
  )
}
