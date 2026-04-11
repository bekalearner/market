'use client'

import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { PaymentMethod, PaymentMethodDataDto } from '@/entities/payment-method'
import { paymentMethodDefaultValues, paymentMethodFormSchema, usePaymentMethodAdd, usePaymentMethodEdit } from '@/entities/payment-method'
import { FormItem, IconPicker } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save } from 'lucide-react'

type Props = { entity: Nullable<PaymentMethod>; onSuccess: (createdId?: string) => void; onCancel: () => void }

export default function PaymentMethodSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({ resolver: zodResolver(paymentMethodFormSchema()), defaultValues: paymentMethodDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = usePaymentMethodAdd()
  const editMutation = usePaymentMethodEdit()

  useEffect(() => { setFocus('name') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data }); toast.success('Метод оплаты обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as PaymentMethodDataDto); toast.success('Метод оплаты создан')
        onSuccess(closeRef.current ? undefined : (created as { id: string })?.id)
      }
    } catch { toast.error('Ошибка при сохранении') }
  })

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование' : 'Новый метод оплаты'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button type="submit" variant="outline" size="sm" disabled={isSubmitting} onClick={() => { closeRef.current = false }} className="hidden sm:inline-flex">
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5" onClick={() => { closeRef.current = true }}>
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isSubmitting ? 'Сохранение...' : 'Сохранить и закрыть'}</span>
              <span className="sm:hidden">{isSubmitting ? '...' : 'Сохранить'}</span>
            </Button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Метод оплаты</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="name" control={control} render={({ field, fieldState }) => (
                <FormItem label="Название" fieldState={fieldState} required><Input {...field} placeholder="Наличными при получении" /></FormItem>
              )} />
              <Controller name="description" control={control} render={({ field, fieldState }) => (
                <FormItem label="Описание" fieldState={fieldState}><Textarea {...field} rows={2} /></FormItem>
              )} />
              <Controller name="icon" control={control} render={({ field, fieldState }) => (
                <FormItem label="Иконка" fieldState={fieldState}><IconPicker value={field.value} onChange={field.onChange} /></FormItem>
              )} />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="isActive" control={control} render={({ field }) => (
                <div className="flex items-center justify-between"><Label>Активен</Label><Switch checked={field.value} onCheckedChange={field.onChange} /></div>
              )} />
              <Controller name="sortOrder" control={control} render={({ field, fieldState }) => (
                <FormItem label="Порядок сортировки" fieldState={fieldState}><Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} min={0} /></FormItem>
              )} />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
