'use client'

import { toast } from 'sonner'
import type { Order } from '@/entities/order'
import { useOrderUpdateStatus } from '@/entities/order'
import { Button } from '@/shared/ui/shadcn/button'

type Props = { order: Order; onSuccess: () => void }

const transitions: Record<string, { label: string; status: string; className: string }[]> = {
  NEW: [
    { label: 'В обработку', status: 'PROCESSING', className: 'bg-yellow-500 hover:bg-yellow-600 text-white' },
    { label: 'Отменить', status: 'CANCELLED', className: 'bg-red-500 hover:bg-red-600 text-white' },
  ],
  PROCESSING: [
    { label: 'Завершить', status: 'COMPLETED', className: 'bg-green-500 hover:bg-green-600 text-white' },
    { label: 'Отменить', status: 'CANCELLED', className: 'bg-red-500 hover:bg-red-600 text-white' },
  ],
}

export default function OrderStatusChange({ order, onSuccess }: Props) {
  const mutation = useOrderUpdateStatus()
  const actions = transitions[order.status] ?? []

  const handleChange = async (status: string) => {
    try {
      await mutation.mutateAsync({ id: order.id, status })
      toast.success('Статус обновлён')
      onSuccess()
    } catch {
      toast.error('Ошибка при обновлении статуса')
    }
  }

  if (actions.length === 0) return <p className="text-sm text-muted-foreground">Нет доступных действий</p>

  return (
    <div className="flex gap-2">
      {actions.map((a) => (
        <Button key={a.status} onClick={() => handleChange(a.status)} disabled={mutation.isPending}
          className={a.className}>
          {a.label}
        </Button>
      ))}
    </div>
  )
}
