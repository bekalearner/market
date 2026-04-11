'use client'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { attributeGroupKeys } from '@/entities/attribute-group'
import AttributeGroupSave from '@/features/attribute-group-save'

export default function NewAttributeGroupPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  return <AttributeGroupSave entity={null} onSuccess={(createdId) => { queryClient.invalidateQueries({ queryKey: attributeGroupKeys.key() }); router.push(createdId ? `/specs/${createdId}/edit` : '/specs') }} onCancel={() => router.push('/specs')} />
}
