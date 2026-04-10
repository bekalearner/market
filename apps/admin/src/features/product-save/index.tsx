'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { Product, ProductDataDto, ProductLabel } from '@/entities/product'
import { productDefaultValues, productFormSchema, useProductAdd, useProductEdit } from '@/entities/product'
import { useCategoryListQuery } from '@/entities/category'
import { useQuery } from '@tanstack/react-query'
import type { AttributeGroup } from '@market/shared-types'
import { api } from '@/shared/api/client'
import { attributeGroupKeys } from '@/entities/attribute-group'
import { FormItem, BaseSelect, BaseInputNumber, ImageGalleryUpload, CategoryTreeSelect } from '@/shared/ui/form'
import { Plus, Trash2, Save, Percent, SlidersHorizontal, Type } from 'lucide-react'
import { Input } from '@/shared/ui/shadcn/input'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Badge } from '@/shared/ui/shadcn/badge'
import { cn } from '@/shared/lib/utils'

const LABEL_OPTIONS = [
  { value: 'NEW', label: 'Новинка', className: 'bg-blue-500' },
  { value: 'HIT', label: 'Хит', className: 'bg-amber-500' },
  { value: 'SALE', label: 'Акция', className: 'bg-red-500' },
] as const

type AttrField = { attributeGroupId: string | null; name: string; value: string; sortOrder: number }

type ProductWithGroups = Product & { categoryAttributeGroups?: AttributeGroup[] }

type Props = {
  entity: Nullable<ProductWithGroups>
  onSuccess: () => void
  onCancel: () => void
}

export default function ProductSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({
    resolver: zodResolver(productFormSchema()),
    defaultValues: productDefaultValues(entity),
  })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus, watch, setValue } = form

  const addMutation = useProductAdd()
  const editMutation = useProductEdit()
  const { data: categories = [] } = useCategoryListQuery()

  const attributes = useFieldArray({ control, name: 'attributes' })
  const variants = useFieldArray({ control, name: 'variants' })

  const watchCategoryId = watch('categoryId')
  const labels = watch('labels')
  const oldPrice = watch('oldPrice')
  const price = watch('price')

  // For editing: entity already has categoryAttributeGroups from admin API
  // For new product: fetch when category changes
  const initialGroups = entity?.categoryAttributeGroups
  const { data: fetchedGroups = [], isLoading: isLoadingGroups } = useQuery<AttributeGroup[]>({
    queryKey: [...attributeGroupKeys.key(), 'by-category', watchCategoryId],
    queryFn: () => api.get(`/admin/categories/${watchCategoryId}/attribute-groups`).then((r) => r.data.data ?? r.data),
    enabled: !!watchCategoryId && !initialGroups,
  })
  const categoryAttributeGroups = initialGroups ?? fetchedGroups

  // Cache attribute values per category so switching A→B→A restores entered values
  const valuesCache = useRef<Map<string, AttrField[]>>(new Map())
  const appliedKeyRef = useRef('')

  useEffect(() => {
    if (!watchCategoryId || isLoadingGroups) return

    const key = `${watchCategoryId}:${categoryAttributeGroups.map((g) => g.id).join(',')}`
    if (key === appliedKeyRef.current) return

    // Save current group attrs to cache before replacing
    const prevCategoryId = appliedKeyRef.current.split(':')[0]
    if (prevCategoryId) {
      const groupAttrs = attributes.fields
        .filter((f) => (f as Record<string, unknown>).attributeGroupId)
        .map((f) => ({
          attributeGroupId: (f as Record<string, unknown>).attributeGroupId as string,
          name: (f as Record<string, unknown>).name as string,
          value: (f as Record<string, unknown>).value as string,
          sortOrder: (f as Record<string, unknown>).sortOrder as number,
        }))
      if (groupAttrs.length > 0) {
        valuesCache.current.set(prevCategoryId, groupAttrs)
      }
    }

    appliedKeyRef.current = key

    // Try to restore from cache, otherwise create empty fields
    const cached = valuesCache.current.get(watchCategoryId)
    const customAttrs = attributes.fields.filter((f) => !(f as Record<string, unknown>).attributeGroupId)

    const currentGroupAttrs = attributes.fields.filter((f) => (f as Record<string, unknown>).attributeGroupId)

    const newGroupFields: AttrField[] = categoryAttributeGroups.map((ag, i) => {
      // 1. Check cache (category switch-back)
      const cachedField = cached?.find((c) => c.attributeGroupId === ag.id)
      if (cachedField?.value) return { ...cachedField, name: ag.name, sortOrder: i }
      // 2. Check current form fields (existing product / already filled)
      const currentField = currentGroupAttrs.find((f) => (f as Record<string, unknown>).attributeGroupId === ag.id)
      const currentValue = currentField ? (currentField as Record<string, unknown>).value as string : ''
      if (currentValue) return { attributeGroupId: ag.id, name: ag.name, value: currentValue, sortOrder: i }
      // 3. Empty
      return { attributeGroupId: ag.id, name: ag.name, value: '', sortOrder: i }
    })

    const newCustomFields: AttrField[] = customAttrs.map((f, i) => ({
      attributeGroupId: null,
      name: (f as Record<string, unknown>).name as string || '',
      value: (f as Record<string, unknown>).value as string || '',
      sortOrder: newGroupFields.length + i,
    }))

    attributes.replace([...newGroupFields, ...newCustomFields])
  }, [categoryAttributeGroups, watchCategoryId, isLoadingGroups])

  const discount = oldPrice && oldPrice > 0 ? Math.round(((oldPrice - (price || 0)) / oldPrice) * 100) : 0

  useEffect(() => { setFocus('name') }, [setFocus])

  const toggleLabel = useCallback((value: string) => {
    const current = (labels || []) as ProductLabel[]
    setValue('labels', current.includes(value as ProductLabel) ? current.filter((l) => l !== value) : [...current, value as ProductLabel])
  }, [labels, setValue])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data })
        toast.success('Товар обновлён')
      } else {
        await addMutation.mutateAsync(data as ProductDataDto)
        toast.success('Товар создан')
      }
      if (closeRef.current) onSuccess()
    } catch {
      toast.error('Ошибка при сохранении')
    }
  })

  const categoryAttrFields = attributes.fields.filter((f) => (f as Record<string, unknown>).attributeGroupId)
  const filledCount = categoryAttrFields.filter((f) => (f as Record<string, unknown>).value).length
  const customAttrFields = attributes.fields.filter((f) => !(f as Record<string, unknown>).attributeGroupId)

  const renderAttributeInput = (ag: AttributeGroup, fieldIndex: number) => {
    switch (ag.type) {
      case 'SELECT':
        return (
          <Controller name={`attributes.${fieldIndex}.value`} control={control} render={({ field }) => (
            <BaseSelect value={field.value} options={ag.values.map((v) => ({ label: v, value: v }))} onChange={(v) => field.onChange(v ?? '')} placeholder="Выберите..." />
          )} />
        )
      case 'BOOLEAN':
        return (
          <Controller name={`attributes.${fieldIndex}.value`} control={control} render={({ field }) => (
            <div className="flex items-center gap-2 h-9">
              <Switch checked={field.value === 'Да'} onCheckedChange={(v) => field.onChange(v ? 'Да' : 'Нет')} />
              <span className="text-sm text-muted-foreground">{field.value === 'Да' ? 'Да' : field.value === 'Нет' ? 'Нет' : 'Не задано'}</span>
            </div>
          )} />
        )
      case 'NUMBER':
        return (
          <Controller name={`attributes.${fieldIndex}.value`} control={control} render={({ field }) => (
            <Input {...field} type="number" placeholder={`Введите ${ag.name.toLowerCase()}`} />
          )} />
        )
      default:
        return (
          <Controller name={`attributes.${fieldIndex}.value`} control={control} render={({ field }) => (
            <Input {...field} placeholder={`Введите ${ag.name.toLowerCase()}`} />
          )} />
        )
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel} className="shrink-0">Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование' : 'Новый товар'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Controller name="isActive" control={control} render={({ field }) => (
              <div className="flex items-center gap-1.5">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                <Label className="text-xs sm:text-sm hidden sm:inline">{field.value ? 'Активен' : 'Черновик'}</Label>
              </div>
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
            <CardHeader><CardTitle>Основная информация</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="name" control={control} render={({ field, fieldState }) => (
                <FormItem label="Название" fieldState={fieldState} required>
                  <Input {...field} placeholder="Например: Швабра с отжимом" />
                </FormItem>
              )} />
              <Controller name="description" control={control} render={({ field, fieldState }) => (
                <FormItem label="Описание" fieldState={fieldState}>
                  <Textarea {...field} rows={3} placeholder="Краткое описание товара" />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Изображения</CardTitle></CardHeader>
            <CardContent>
              <Controller name="images" control={control} render={({ field }) => (
                <ImageGalleryUpload value={field.value} onChange={field.onChange} />
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <CardTitle>Характеристики</CardTitle>
                {categoryAttrFields.length > 0 && (
                  <Badge variant="secondary" className="text-xs">{filledCount}/{categoryAttrFields.length}</Badge>
                )}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => attributes.append({ attributeGroupId: null, name: '', value: '', sortOrder: attributes.fields.length })}>
                <Plus className="h-3.5 w-3.5" /> Своя характеристика
              </Button>
            </CardHeader>
            <CardContent>
              {categoryAttrFields.length > 0 && (
                <div className="space-y-1 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Атрибуты категории</p>
                  </div>
                  {attributes.fields.map((f, i) => {
                    const groupId = (f as Record<string, unknown>).attributeGroupId as string | null
                    if (!groupId) return null
                    const ag = categoryAttributeGroups.find((g) => g.id === groupId)
                    if (!ag) return null
                    const currentValue = (f as Record<string, unknown>).value as string

                    return (
                      <div key={f.id} className={cn(
                        'flex gap-3 items-center rounded-lg px-3 py-2.5 transition-colors',
                        currentValue ? 'bg-primary/5' : 'bg-muted/50',
                      )}>
                        <div className="w-36 shrink-0">
                          <Label className="text-sm font-medium">{ag.name}</Label>
                          {ag.unit && <span className="text-xs text-muted-foreground ml-1">({ag.unit})</span>}
                        </div>
                        <div className="flex-1">{renderAttributeInput(ag, i)}</div>
                        {currentValue && (
                          <button type="button" className="text-muted-foreground hover:text-destructive shrink-0 p-1" onClick={() => setValue(`attributes.${i}.value`, '')}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {customAttrFields.length > 0 && (
                <div className="space-y-2">
                  {categoryAttrFields.length > 0 && <Separator className="my-3" />}
                  <div className="flex items-center gap-2 mb-2">
                    <Type className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Дополнительные</p>
                  </div>
                  {attributes.fields.map((f, i) => {
                    if ((f as Record<string, unknown>).attributeGroupId) return null
                    return (
                      <div key={f.id} className="flex gap-2 items-center">
                        <Controller name={`attributes.${i}.name`} control={control} render={({ field }) => (
                          <Input {...field} placeholder="Название" className="flex-1" />
                        )} />
                        <Controller name={`attributes.${i}.value`} control={control} render={({ field }) => (
                          <Input {...field} placeholder="Значение" className="flex-1" />
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="shrink-0 h-9 w-9" onClick={() => attributes.remove(i)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}

              {attributes.fields.length === 0 && (
                <div className="text-center py-6">
                  <SlidersHorizontal className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {!watchCategoryId
                      ? 'Выберите категорию — атрибуты подтянутся автоматически'
                      : isLoadingGroups
                        ? 'Загрузка атрибутов категории...'
                        : 'У этой категории нет привязанных атрибутов. Добавьте свои вручную.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Варианты</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={() => variants.append({ name: '', price: 0, oldPrice: undefined, inStock: true, isDefault: false, sortOrder: variants.fields.length })}>
                <Plus className="h-3.5 w-3.5" /> Добавить
              </Button>
            </CardHeader>
            <CardContent>
              {variants.fields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Нет вариантов</p>
              ) : (
                <div className="space-y-3">
                  {variants.fields.map((f, i) => (
                    <div key={f.id} className="rounded-lg border p-3 space-y-2">
                      <div className="flex gap-2">
                        <Controller name={`variants.${i}.name`} control={control} render={({ field }) => (
                          <Input {...field} placeholder="Название" className="flex-1" />
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => variants.remove(i)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <div className="flex gap-2 items-center">
                        <Controller name={`variants.${i}.price`} control={control} render={({ field }) => (
                          <Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} placeholder="Цена" min={0} className="w-28" />
                        )} />
                        <Controller name={`variants.${i}.inStock`} control={control} render={({ field }) => (
                          <div className="flex items-center gap-1.5">
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                            <Label className="text-xs">В наличии</Label>
                          </div>
                        )} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="meta.title" control={control} render={({ field, fieldState }) => (
                <FormItem label="Meta Title" fieldState={fieldState}>
                  <Input {...field} placeholder="Заголовок для поисковых систем" />
                </FormItem>
              )} />
              <Controller name="meta.description" control={control} render={({ field, fieldState }) => (
                <FormItem label="Meta Description" fieldState={fieldState}>
                  <Textarea {...field} rows={2} placeholder="Описание для поисковых систем" />
                </FormItem>
              )} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="inStock" control={control} render={({ field }) => (
                <div className="flex items-center justify-between"><Label>В наличии</Label><Switch checked={field.value} onCheckedChange={field.onChange} /></div>
              )} />
              <Controller name="isActive" control={control} render={({ field }) => (
                <div className="flex items-center justify-between"><Label>Активен</Label><Switch checked={field.value} onCheckedChange={field.onChange} /></div>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Организация</CardTitle></CardHeader>
            <CardContent>
              <Controller name="categoryId" control={control} render={({ field, fieldState }) => (
                <FormItem label="Категория" fieldState={fieldState} required>
                  <CategoryTreeSelect value={field.value} categories={categories} onChange={(v) => field.onChange(v ?? '')} placeholder="Выберите" />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Цена</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="price" control={control} render={({ field, fieldState }) => (
                <FormItem label="Цена (сом)" fieldState={fieldState} required>
                  <Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} min={0} />
                </FormItem>
              )} />
              <Controller name="oldPrice" control={control} render={({ field, fieldState }) => (
                <FormItem label="Старая цена" fieldState={fieldState}>
                  <BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Без скидки" />
                </FormItem>
              )} />
              {discount > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950 px-3 py-2 text-red-600">
                  <Percent className="h-4 w-4" />
                  <span className="text-sm font-medium">Скидка {discount}%</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Метки</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {LABEL_OPTIONS.map((opt) => (
                  <button key={opt.value} type="button" onClick={() => toggleLabel(opt.value)}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-medium border-2 transition-colors',
                      ((labels || []) as ProductLabel[]).includes(opt.value as ProductLabel)
                        ? `${opt.className} text-white border-transparent`
                        : 'bg-transparent border-border text-muted-foreground hover:border-foreground/30',
                    )}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
