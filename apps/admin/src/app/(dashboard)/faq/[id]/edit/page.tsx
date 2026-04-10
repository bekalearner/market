'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { faqKeys, faqService } from '@/entities/faq'
import FaqSave from '@/features/faq-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...faqKeys.key(), 'one', id],
    queryFn: () => faqService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Вопрос не найден</div>

  return <FaqSave entity={entity} onSuccess={() => { queryClient.invalidateQueries({ queryKey: faqKeys.key() }); router.push('/faq') }} onCancel={() => router.push('/faq')} />
}
