'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { paymentMethodKeys, paymentMethodService } from '@/entities/payment-method'
import PaymentMethodSave from '@/features/payment-method-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditPaymentMethodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...paymentMethodKeys.key(), 'one', id],
    queryFn: () => paymentMethodService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Метод оплаты не найден</div>

  return (
    <PaymentMethodSave
      entity={entity}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: paymentMethodKeys.key() })
        router.push('/payment-methods')
      }}
      onCancel={() => router.push('/payment-methods')}
    />
  )
}
