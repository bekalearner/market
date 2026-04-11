'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { paymentMethodKeys } from '@/entities/payment-method'
import PaymentMethodSave from '@/features/payment-method-save'

export default function NewPaymentMethodPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <PaymentMethodSave
      entity={null}
      onSuccess={(createdId) => {
        queryClient.invalidateQueries({ queryKey: paymentMethodKeys.key() })
        router.push(createdId ? `/payment-methods/${createdId}/edit` : '/payment-methods')
      }}
      onCancel={() => router.push('/payment-methods')}
    />
  )
}
