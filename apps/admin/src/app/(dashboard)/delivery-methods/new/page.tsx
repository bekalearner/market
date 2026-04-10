'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { deliveryMethodKeys } from '@/entities/delivery-method'
import DeliveryMethodSave from '@/features/delivery-method-save'

export default function NewDeliveryMethodPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <DeliveryMethodSave
      entity={null}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: deliveryMethodKeys.key() })
        router.push('/delivery-methods')
      }}
      onCancel={() => router.push('/delivery-methods')}
    />
  )
}
