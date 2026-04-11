'use client'

import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { PromoCode, PromoCodeDataDto } from '@/entities/promo-code'
import { promoCodeDefaultValues, promoCodeFormSchema, usePromoCodeAdd, usePromoCodeEdit } from '@/entities/promo-code'
import { FormItem, BaseSelect, BaseInputNumber, DatePicker } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save } from 'lucide-react'

type Props = { entity: Nullable<PromoCode>; onSuccess: (createdId?: string) => void; onCancel: () => void }

export default function PromoCodeSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({ resolver: zodResolver(promoCodeFormSchema()), defaultValues: promoCodeDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = usePromoCodeAdd()
  const editMutation = usePromoCodeEdit()

  useEffect(() => { setFocus('code') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data }); toast.success('Промокод обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as PromoCodeDataDto); toast.success('Промокод создан')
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
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование промокода' : 'Новый промокод'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Controller name="isActive" control={control} render={({ field }) => (
              <div className="flex items-center gap-2 mr-1"><Switch checked={field.value} onCheckedChange={field.onChange} /><Label className="text-sm hidden sm:inline">{field.value ? 'Активен' : 'Черновик'}</Label></div>
            )} />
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
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Промокод</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Controller name="code" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Код" fieldState={fieldState} required>
                    <Input {...field} className="font-mono uppercase" placeholder="WELCOME500" />
                  </FormItem>
                )} />
                <Controller name="discountType" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Тип скидки" fieldState={fieldState} required>
                    <BaseSelect value={field.value} options={[{ label: 'Процент (%)', value: 'PERCENTAGE' }, { label: 'Фиксированная (сом)', value: 'FIXED' }]} onChange={(v) => field.onChange(v ?? 'PERCENTAGE')} />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Controller name="discountValue" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Размер скидки" fieldState={fieldState} required>
                    <BaseInputNumber value={field.value} onChange={(v) => field.onChange(v ?? 0)} min={0} />
                  </FormItem>
                )} />
                <Controller name="minOrderAmount" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Мин. сумма заказа" fieldState={fieldState}>
                    <BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Без лимита" />
                  </FormItem>
                )} />
                <Controller name="maxDiscount" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Макс. скидка" fieldState={fieldState}>
                    <BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Без лимита" />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Период действия</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Controller name="startsAt" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Начало" fieldState={fieldState} required>
                    <DatePicker value={field.value} onChange={(v) => field.onChange(v ?? '')} />
                  </FormItem>
                )} />
                <Controller name="expiresAt" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Конец" fieldState={fieldState} required>
                    <DatePicker value={field.value} onChange={(v) => field.onChange(v ?? '')} />
                  </FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Ограничения</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="usageLimit" control={control} render={({ field, fieldState }) => (
                <FormItem label="Лимит использований" fieldState={fieldState}>
                  <BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Безлимитно" />
                </FormItem>
              )} />
              {entity && (
                <div className="text-sm"><span className="text-muted-foreground">Использовано:</span> <span className="font-medium">{entity.usageCount}</span></div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent>
              <Controller name="isActive" control={control} render={({ field }) => (
                <div className="flex items-center justify-between"><Label>Активен</Label><Switch checked={field.value} onCheckedChange={field.onChange} /></div>
              )} />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
