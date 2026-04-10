'use client'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { faqKeys } from '@/entities/faq'
import FaqSave from '@/features/faq-save'

export default function NewFaqPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  return <FaqSave entity={null} onSuccess={() => { queryClient.invalidateQueries({ queryKey: faqKeys.key() }); router.push('/faq') }} onCancel={() => router.push('/faq')} />
}
