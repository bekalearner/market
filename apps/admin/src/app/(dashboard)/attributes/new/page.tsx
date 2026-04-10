'use client'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { attributeGroupKeys } from '@/entities/attribute-group'
import AttributeGroupSave from '@/features/attribute-group-save'

export default function NewAttributeGroupPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  return <AttributeGroupSave entity={null} onSuccess={() => { queryClient.invalidateQueries({ queryKey: attributeGroupKeys.key() }); router.push('/attributes') }} onCancel={() => router.push('/attributes')} />
}
