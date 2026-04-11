'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import type { AttributeGroup } from '@market/shared-types'
import type { Nullable } from '@/shared/api/_common'
import type { Product, ProductDataDto, ProductLabel } from '@/entities/product'
import { productDefaultValues, productFormSchema, useProductAdd, useProductEdit } from '@/entities/product'
import { useCategoryListQuery, categoryService } from '@/entities/category'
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

// ── Types ──────────────────────────────────────────────────────

interface AttrField {
  attributeGroupId: string | null
  name: string
  value: string
  sortOrder: number
}

type AttrFieldWithId = AttrField & { id: string }

type ProductWithGroups = Product & { categoryAttributeGroups?: AttributeGroup[] }

type Props = {
  entity: Nullable<ProductWithGroups>
  onSuccess: (createdId?: string) => void
  onCancel: () => void
}

// ── Constants ──────────────────────────────────────────────────

const LABEL_OPTIONS = [
  { value: 'NEW', label: 'Новинка', className: 'bg-blue-500' },
  { value: 'HIT', label: 'Хит', className: 'bg-amber-500' },
  { value: 'SALE', label: 'Акция', className: 'bg-red-500' },
] as const

// ── Hooks ──────────────────────────────────────────────────────

function useCategorySpecGroups(categoryId: string, entity: Nullable<ProductWithGroups>) {
  const initialGroups = entity?.categoryAttributeGroups
  const isOriginalCategory = categoryId === entity?.category?.id

  const { data: fetchedGroups = [], isLoading } = useQuery<AttributeGroup[]>({
    queryKey: [...attributeGroupKeys.key(), 'by-category', categoryId],
    queryFn: () => categoryService.getSpecGroups(categoryId),
    enabled: !!categoryId && !(initialGroups && isOriginalCategory),
  })

  const groups = initialGroups && isOriginalCategory ? initialGroups : fetchedGroups

  return { groups, isLoading }
}

// ── Helpers ────────────────────────────────────────────────────

function buildGroupFields(
  groups: AttributeGroup[],
  currentFields: AttrFieldWithId[],
  cached: AttrField[] | undefined,
): AttrField[] {
  const current = currentFields.filter((f) => f.attributeGroupId)

  return groups.map((ag, i) => {
    const fromCache = cached?.find((c) => c.attributeGroupId === ag.id)
    if (fromCache?.value) return { ...fromCache, name: ag.name, sortOrder: i }

    const fromForm = current.find((f) => f.attributeGroupId === ag.id)
    if (fromForm?.value) return { attributeGroupId: ag.id, name: ag.name, value: fromForm.value, sortOrder: i }

    return { attributeGroupId: ag.id, name: ag.name, value: '', sortOrder: i }
  })
}

function extractCustomFields(fields: AttrFieldWithId[], startIndex: number): AttrField[] {
  return fields
    .filter((f) => !f.attributeGroupId)
    .map((f, i) => ({
      attributeGroupId: null,
      name: f.name || '',
      value: f.value || '',
      sortOrder: startIndex + i,
    }))
}

// ── Component ──────────────────────────────────────────────────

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

  // Typed alias — avoids `as Record<string, unknown>` everywhere
  const fields = attributes.fields as AttrFieldWithId[]
  const categoryFields = fields.filter((f) => f.attributeGroupId)
  const customFields = fields.filter((f) => !f.attributeGroupId)
  const filledCount = categoryFields.filter((f) => f.value).length

  const watchCategoryId = watch('categoryId')
  const labels = watch('labels') as ProductLabel[]
  const oldPrice = watch('oldPrice')
  const price = watch('price')
  const discount = oldPrice && oldPrice > 0
    ? Math.round(((oldPrice - (price || 0)) / oldPrice) * 100)
    : 0

  const { groups: specGroups, isLoading: isLoadingSpecs } = useCategorySpecGroups(watchCategoryId, entity)

  // ── Sync spec fields when category changes ───────────────────

  const valuesCache = useRef<Map<string, AttrField[]>>(new Map())
  const appliedKeyRef = useRef('')

  useEffect(() => {
    if (!watchCategoryId || isLoadingSpecs) return

    const key = `${watchCategoryId}:${specGroups.map((g) => g.id).join(',')}`
    if (key === appliedKeyRef.current) return

    // Stash current group values before replacing
    const prevCategoryId = appliedKeyRef.current.split(':')[0]
    if (prevCategoryId) {
      const groupAttrs = fields.filter((f) => f.attributeGroupId)
      if (groupAttrs.length > 0) valuesCache.current.set(prevCategoryId, groupAttrs)
    }

    appliedKeyRef.current = key

    const cached = valuesCache.current.get(watchCategoryId)
    const groupFields = buildGroupFields(specGroups, fields, cached)
    const custom = extractCustomFields(fields, groupFields.length)

    attributes.replace([...groupFields, ...custom])
  }, [specGroups, watchCategoryId, isLoadingSpecs])

  // ── Actions ──────────────────────────────────────────────────

  useEffect(() => { setFocus('name') }, [setFocus])

  const toggleLabel = useCallback((value: string) => {
    const next = labels.includes(value as ProductLabel)
      ? labels.filter((l) => l !== value)
      : [...labels, value as ProductLabel]
    setValue('labels', next)
  }, [labels, setValue])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data })
        toast.success('Товар обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as ProductDataDto)
        toast.success('Товар создан')
        onSuccess(closeRef.current ? undefined : (created as { id: string })?.id)
      }
    } catch {
      toast.error('Ошибка при сохранении')
    }
  })

  const addCustomAttribute = () =>
    attributes.append({ attributeGroupId: null, name: '', value: '', sortOrder: fields.length })

  // ── Render helpers ───────────────────────────────────────────

  const renderSpecInput = (ag: AttributeGroup, fieldIndex: number) => {
    const placeholder = `Введите ${ag.name.toLowerCase()}`

    switch (ag.type) {
      case 'SELECT':
        return (
          <Controller
            name={`attributes.${fieldIndex}.value`}
            control={control}
            render={({ field }) => (
              <BaseSelect
                value={field.value}
                options={ag.values.map((v) => ({ label: v, value: v }))}
                onChange={(v) => field.onChange(v ?? '')}
                placeholder="Выберите..."
              />
            )}
          />
        )

      case 'BOOLEAN':
        return (
          <Controller
            name={`attributes.${fieldIndex}.value`}
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2 h-9">
                <Switch
                  checked={field.value === 'Да'}
                  onCheckedChange={(v) => field.onChange(v ? 'Да' : 'Нет')}
                />
                <span className="text-sm text-muted-foreground">
                  {field.value === 'Да' ? 'Да' : field.value === 'Нет' ? 'Нет' : 'Не задано'}
                </span>
              </div>
            )}
          />
        )

      case 'NUMBER':
        return (
          <Controller
            name={`attributes.${fieldIndex}.value`}
            control={control}
            render={({ field }) => <Input {...field} type="number" placeholder={placeholder} />}
          />
        )

      default:
        return (
          <Controller
            name={`attributes.${fieldIndex}.value`}
            control={control}
            render={({ field }) => <Input {...field} placeholder={placeholder} />}
          />
        )
    }
  }

  // ── JSX ──────────────────────────────────────────────────────

  return (
    <form onSubmit={onSubmit}>
      {/* ── Toolbar ── */}
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel} className="shrink-0">
              Назад
            </Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">
              {entity ? 'Редактирование' : 'Новый товар'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-1.5">
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                  <Label className="text-xs sm:text-sm hidden sm:inline">
                    {field.value ? 'Активен' : 'Черновик'}
                  </Label>
                </div>
              )}
            />
            <Button
              type="submit"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => { closeRef.current = false }}
              className="hidden sm:inline-flex"
            >
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="gap-1.5"
              onClick={() => { closeRef.current = true }}
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isSubmitting ? 'Сохранение...' : 'Сохранить и закрыть'}</span>
              <span className="sm:hidden">{isSubmitting ? '...' : 'Сохранить'}</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left column ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Основная информация */}
          <Card>
            <CardHeader><CardTitle>Основная информация</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Название" fieldState={fieldState} required>
                    <Input {...field} placeholder="Например: Швабра с отжимом" />
                  </FormItem>
                )}
              />
              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Описание" fieldState={fieldState}>
                    <Textarea {...field} rows={3} placeholder="Краткое описание товара" />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Изображения */}
          <Card>
            <CardHeader><CardTitle>Изображения</CardTitle></CardHeader>
            <CardContent>
              <Controller
                name="images"
                control={control}
                render={({ field }) => <ImageGalleryUpload value={field.value} onChange={field.onChange} />}
              />
            </CardContent>
          </Card>

          {/* Характеристики */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <CardTitle>Характеристики</CardTitle>
                {categoryFields.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {filledCount}/{categoryFields.length}
                  </Badge>
                )}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addCustomAttribute}>
                <Plus className="h-3.5 w-3.5" /> Своя характеристика
              </Button>
            </CardHeader>

            <CardContent>
              {/* Характеристики категории */}
              {categoryFields.length > 0 && (
                <div className="space-y-1 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Характеристики категории
                    </p>
                  </div>

                  {fields.map((f, i) => {
                    if (!f.attributeGroupId) return null
                    const ag = specGroups.find((g) => g.id === f.attributeGroupId)
                    if (!ag) return null

                    return (
                      <div
                        key={f.id}
                        className={cn(
                          'flex gap-3 items-center rounded-lg px-3 py-2.5 transition-colors',
                          f.value ? 'bg-primary/5' : 'bg-muted/50',
                        )}
                      >
                        <div className="w-36 shrink-0">
                          <Label className="text-sm font-medium">{ag.name}</Label>
                          {ag.unit && <span className="text-xs text-muted-foreground ml-1">({ag.unit})</span>}
                        </div>
                        <div className="flex-1">{renderSpecInput(ag, i)}</div>
                        {f.value && (
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-destructive shrink-0 p-1"
                            onClick={() => setValue(`attributes.${i}.value`, '')}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Дополнительные (кастомные) */}
              {customFields.length > 0 && (
                <div className="space-y-2">
                  {categoryFields.length > 0 && <Separator className="my-3" />}
                  <div className="flex items-center gap-2 mb-2">
                    <Type className="h-3.5 w-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Дополнительные
                    </p>
                  </div>

                  {fields.map((f, i) => {
                    if (f.attributeGroupId) return null
                    return (
                      <div key={f.id} className="flex gap-2 items-center">
                        <Controller
                          name={`attributes.${i}.name`}
                          control={control}
                          render={({ field }) => <Input {...field} placeholder="Название" className="flex-1" />}
                        />
                        <Controller
                          name={`attributes.${i}.value`}
                          control={control}
                          render={({ field }) => <Input {...field} placeholder="Значение" className="flex-1" />}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="shrink-0 h-9 w-9"
                          onClick={() => attributes.remove(i)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Пустое состояние */}
              {fields.length === 0 && (
                <div className="text-center py-6">
                  <SlidersHorizontal className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {!watchCategoryId
                      ? 'Выберите категорию — характеристики подтянутся автоматически'
                      : isLoadingSpecs
                        ? 'Загрузка характеристик категории...'
                        : 'У этой категории нет привязанных характеристик. Добавьте свои вручную.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller
                name="meta.title"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Meta Title" fieldState={fieldState}>
                    <Input {...field} placeholder="Заголовок для поисковых систем" />
                  </FormItem>
                )}
              />
              <Controller
                name="meta.description"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Meta Description" fieldState={fieldState}>
                    <Textarea {...field} rows={2} placeholder="Описание для поисковых систем" />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
        </div>

        {/* ── Right column ── */}
        <div className="space-y-6">
          {/* Статус */}
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller
                name="inStock"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between">
                    <Label>В наличии</Label>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </div>
                )}
              />
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between">
                    <Label>Активен</Label>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </div>
                )}
              />
            </CardContent>
          </Card>

          {/* Категория */}
          <Card>
            <CardHeader><CardTitle>Организация</CardTitle></CardHeader>
            <CardContent>
              <Controller
                name="categoryId"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Категория" fieldState={fieldState} required>
                    <CategoryTreeSelect
                      value={field.value}
                      categories={categories}
                      onChange={(v) => field.onChange(v ?? '')}
                      placeholder="Выберите"
                    />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Цена */}
          <Card>
            <CardHeader><CardTitle>Цена</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller
                name="price"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Цена (сом)" fieldState={fieldState} required>
                    <Input
                      type="number"
                      value={field.value}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      min={0}
                    />
                  </FormItem>
                )}
              />
              <Controller
                name="oldPrice"
                control={control}
                render={({ field, fieldState }) => (
                  <FormItem label="Старая цена" fieldState={fieldState}>
                    <BaseInputNumber value={field.value} onChange={field.onChange} placeholder="Без скидки" />
                  </FormItem>
                )}
              />
              {discount > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950 px-3 py-2 text-red-600">
                  <Percent className="h-4 w-4" />
                  <span className="text-sm font-medium">Скидка {discount}%</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Метки */}
          <Card>
            <CardHeader><CardTitle>Метки</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {LABEL_OPTIONS.map((opt) => {
                  const active = labels.includes(opt.value as ProductLabel)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleLabel(opt.value)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-xs font-medium border-2 transition-colors',
                        active
                          ? `${opt.className} text-white border-transparent`
                          : 'bg-transparent border-border text-muted-foreground hover:border-foreground/30',
                      )}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
