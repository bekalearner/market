'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { AttributeGroup, AttributeGroupDataDto, AttributeType } from '@/entities/attribute-group'
import { attributeGroupDefaultValues, attributeGroupFormSchema, useAttributeGroupAdd, useAttributeGroupEdit } from '@/entities/attribute-group'
import { FormItem, BaseSelect } from '@/shared/ui/form'
import { Plus, Save, X, Info } from 'lucide-react'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Badge } from '@/shared/ui/shadcn/badge'
import { cn } from '@/shared/lib/utils'

const TYPE_OPTIONS = [
  { value: 'SELECT', label: 'Список' },
  { value: 'BOOLEAN', label: 'Да / Нет' },
  { value: 'TEXT', label: 'Текст' },
  { value: 'NUMBER', label: 'Число' },
] as const

const TYPE_HINTS: Record<string, string> = {
  SELECT: 'Пользователь выбирает одно значение из списка',
  BOOLEAN: 'Простой переключатель Да/Нет',
  TEXT: 'Произвольное текстовое значение',
  NUMBER: 'Числовое значение (можно задать единицу измерения)',
}

const BOOLEAN_VALUES = ['Да', 'Нет']

function typeUsesValues(t: string): boolean {
  return t === 'SELECT'
}

type Props = { entity: Nullable<AttributeGroup>; onSuccess: (createdId?: string) => void; onCancel: () => void }

export default function AttributeGroupSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({ resolver: zodResolver(attributeGroupFormSchema()), defaultValues: attributeGroupDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus, watch, setValue } = form
  const addMutation = useAttributeGroupAdd()
  const editMutation = useAttributeGroupEdit()

  const type = watch('type')
  const values = watch('values')
  const [newValue, setNewValue] = useState('')

  // Store list-type values so they survive round-trips through non-list types
  const stashedValues = useRef<string[]>([])
  const prevType = useRef<AttributeType>(type)

  useEffect(() => { setFocus('name') }, [setFocus])

  useEffect(() => {
    if (prevType.current === type) return
    const from = prevType.current
    prevType.current = type

    // Leaving a list type — stash values for later
    if (typeUsesValues(from) && !typeUsesValues(type)) {
      const nonBoolean = values.filter((v) => !BOOLEAN_VALUES.includes(v))
      if (nonBoolean.length > 0) stashedValues.current = nonBoolean
    }

    // Entering each type
    if (type === 'BOOLEAN') {
      setValue('values', BOOLEAN_VALUES)
    } else if (typeUsesValues(type)) {
      // Coming from a non-list type — restore stashed values
      if (!typeUsesValues(from) && stashedValues.current.length > 0) {
        setValue('values', stashedValues.current)
        stashedValues.current = []
      }
    } else {
      // TEXT or NUMBER
      setValue('values', [])
    }
  }, [type, values, setValue])

  const addValue = () => {
    const trimmed = newValue.trim()
    if (trimmed && !values.includes(trimmed)) {
      setValue('values', [...values, trimmed])
      setNewValue('')
    }
  }

  const removeValue = (val: string) => setValue('values', values.filter((v) => v !== val))

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data })
        toast.success('Характеристика обновлена')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as AttributeGroupDataDto)
        toast.success('Характеристика создана')
        onSuccess(closeRef.current ? undefined : (created as { id: string })?.id)
      }
    } catch {
      toast.error('Ошибка при сохранении')
    }
  })

  const showValues = typeUsesValues(type)
  const showUnit = type !== 'BOOLEAN'

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование' : 'Новая характеристика'}</span>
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
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Основная информация</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="name" control={control} render={({ field, fieldState }) => (
                <FormItem label="Название" fieldState={fieldState} required>
                  <Input {...field} placeholder="Например: Бренд, Цвет, Объём" />
                </FormItem>
              )} />
              <Controller name="slug" control={control} render={({ field, fieldState }) => (
                <FormItem label="Slug (URL)" fieldState={fieldState}>
                  <Input {...field} placeholder="auto-slug" />
                </FormItem>
              )} />
              <Controller name="type" control={control} render={({ field, fieldState }) => (
                <FormItem label="Тип" fieldState={fieldState}>
                  <BaseSelect value={field.value} options={TYPE_OPTIONS as unknown as { value: string; label: string }[]} onChange={(v) => field.onChange(v ?? 'SELECT')} placeholder="Выберите тип" />
                  <p className="text-xs text-muted-foreground mt-1.5 flex items-start gap-1.5">
                    <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    {TYPE_HINTS[type] ?? ''}
                  </p>
                </FormItem>
              )} />
              {showUnit && (
                <Controller name="unit" control={control} render={({ field, fieldState }) => (
                  <FormItem label={type === 'NUMBER' ? 'Единица измерения' : 'Единица измерения (необязательно)'} fieldState={fieldState}>
                    <Input value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value || null)} placeholder="мл, кг, шт..." />
                  </FormItem>
                )} />
              )}
            </CardContent>
          </Card>

          {(showValues || type === 'BOOLEAN') && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-2">
                  <CardTitle>Значения</CardTitle>
                  <Badge variant="secondary" className="text-xs">{values.length}</Badge>
                </div>
                {showValues && stashedValues.current.length > 0 && (
                  <Button type="button" variant="ghost" size="sm" className="text-xs text-muted-foreground"
                    onClick={() => { setValue('values', stashedValues.current); stashedValues.current = [] }}>
                    Восстановить ({stashedValues.current.length})
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                {type === 'BOOLEAN' && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                    <Info className="h-4 w-4 shrink-0" />
                    Значения «Да» и «Нет» заданы автоматически
                  </div>
                )}

                {values.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {values.map((v, vi) => (
                      <Badge key={`${v}-${vi}`} variant="secondary" className={cn('text-sm py-1.5 px-3 gap-1.5', type === 'BOOLEAN' && 'opacity-60')}>
                        {v}
                        {showValues && (
                          <button type="button" onClick={() => removeValue(v)} className="hover:text-destructive transition-colors">
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </Badge>
                    ))}
                  </div>
                )}

                {showValues && (
                  <div className="flex gap-2">
                    <Input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Введите значение и нажмите Enter" className="flex-1"
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addValue() } }} />
                    <Button type="button" variant="outline" size="sm" onClick={addValue} disabled={!newValue.trim()}>
                      <Plus className="h-3.5 w-3.5" /> Добавить
                    </Button>
                  </div>
                )}

                {showValues && values.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">Добавьте варианты значений для этой характеристики</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Предпросмотр</CardTitle></CardHeader>
            <CardContent>
              <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                <Label className="text-sm font-medium">
                  {watch('name') || 'Название характеристики'}
                  {watch('unit') && <span className="text-muted-foreground ml-1">({watch('unit')})</span>}
                </Label>
                {type === 'SELECT' ? (
                  <div className="bg-background rounded-md border px-3 py-2 text-sm text-muted-foreground">
                    {values.length > 0 ? values[0] : 'Выберите...'}
                  </div>
                ) : type === 'BOOLEAN' ? (
                  <div className="flex items-center gap-2">
                    <Switch checked={false} disabled />
                    <span className="text-sm text-muted-foreground">Нет</span>
                  </div>
                ) : type === 'NUMBER' ? (
                  <Input type="number" placeholder="0" disabled className="bg-background" />
                ) : (
                  <Input placeholder="Введите текст..." disabled className="bg-background" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Так характеристика будет выглядеть в форме товара</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Настройки</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="filterable" control={control} render={({ field }) => (
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Использовать как фильтр</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Покупатели смогут фильтровать по этой характеристике</p>
                  </div>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )} />
              <Separator />
              <Controller name="sortOrder" control={control} render={({ field, fieldState }) => (
                <FormItem label="Порядок сортировки" fieldState={fieldState}>
                  <Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} min={0} />
                </FormItem>
              )} />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
