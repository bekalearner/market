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
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: paymentMethodKeys.key() })
        router.push('/payment-methods')
      }}
      onCancel={() => router.push('/payment-methods')}
    />
  )
}
