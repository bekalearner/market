'use client'

import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { DeliveryMethod, DeliveryMethodDataDto } from '@/entities/delivery-method'
import { deliveryMethodDefaultValues, deliveryMethodFormSchema, useDeliveryMethodAdd, useDeliveryMethodEdit } from '@/entities/delivery-method'
import { FormItem, BaseInputNumber } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save } from 'lucide-react'

type Props = { entity: Nullable<DeliveryMethod>; onSuccess: (createdId?: string) => void; onCancel: () => void }

export default function DeliveryMethodSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({ resolver: zodResolver(deliveryMethodFormSchema()), defaultValues: deliveryMethodDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = useDeliveryMethodAdd()
  const editMutation = useDeliveryMethodEdit()

  useEffect(() => { setFocus('name') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data }); toast.success('Метод доставки обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as DeliveryMethodDataDto); toast.success('Метод доставки создан')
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
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование' : 'Новый метод доставки'}</span>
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
            <CardHeader><CardTitle>Метод доставки</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="name" control={control} render={({ field, fieldState }) => (
                <FormItem label="Название" fieldState={fieldState} required><Input {...field} placeholder="Например: Курьерская доставка" /></FormItem>
              )} />
              <Controller name="description" control={control} render={({ field, fieldState }) => (
                <FormItem label="Описание" fieldState={fieldState}><Textarea {...field} rows={2} placeholder="Доставка в течение 1-2 дней" /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <Controller name="price" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Цена (сом)" fieldState={fieldState}><BaseInputNumber value={field.value} onChange={(v) => field.onChange(v ?? 0)} min={0} /></FormItem>
                )} />
                <Controller name="freeFrom" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Бесплатно от (сом)" fieldState={fieldState}><BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Без порога" /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="requiresAddress" control={control} render={({ field }) => (
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Требуется адрес</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Клиент должен указать адрес при оформлении</p>
                  </div>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )} />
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
