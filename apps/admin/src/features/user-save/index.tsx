'use client'

import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { User, UserDataDto } from '@/entities/user'
import { userDefaultValues, userFormSchema, useUserAdd, useUserEdit } from '@/entities/user'
import { FormItem, BaseSelect } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { PasswordInput } from '@/shared/ui/shadcn/password-input'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save, Shield } from 'lucide-react'

const roleOptions = [
  { label: 'Администратор', value: 'ADMIN' },
  { label: 'Редактор', value: 'EDITOR' },
  { label: 'Просмотр', value: 'VIEWER' },
]

type Props = { entity: Nullable<User>; onSuccess: () => void; onCancel: () => void }

export default function UserSave({ entity, onSuccess, onCancel }: Props) {
  const isEdit = !!entity?.id
  const form = useForm({ resolver: zodResolver(userFormSchema(isEdit)), defaultValues: userDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = useUserAdd()
  const editMutation = useUserEdit()

  useEffect(() => { setFocus('displayName') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      const { confirmPassword: _, ...payload } = data
      if (isEdit) {
        const { password, ...rest } = payload
        await editMutation.mutateAsync({ id: entity!.id, data: password ? payload : rest })
        toast.success('Пользователь обновлён')
      } else {
        await addMutation.mutateAsync(payload as UserDataDto)
        toast.success('Пользователь создан')
      }
      if (closeRef.current) onSuccess()
    } catch { toast.error('Ошибка при сохранении') }
  })

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{isEdit ? `Пользователь: ${entity!.displayName}` : 'Новый пользователь'}</span>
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
            <CardHeader><CardTitle>Личные данные</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="displayName" control={control} render={({ field, fieldState }) => (
                <FormItem label="Имя" fieldState={fieldState} required><Input {...field} placeholder="Иван Петров" /></FormItem>
              )} />
              <Controller name="username" control={control} render={({ field, fieldState }) => (
                <FormItem label="Логин" fieldState={fieldState} required><Input {...field} placeholder="ivan" /></FormItem>
              )} />
              <Controller name="password" control={control} render={({ field, fieldState }) => (
                <FormItem label={isEdit ? 'Новый пароль' : 'Пароль'} fieldState={fieldState} required={!isEdit}>
                  <PasswordInput {...field} placeholder={isEdit ? 'Оставьте пустым, чтобы не менять' : 'Минимум 6 символов'} />
                </FormItem>
              )} />
              <Controller name="confirmPassword" control={control} render={({ field, fieldState }) => (
                <FormItem label="Подтверждение пароля" fieldState={fieldState} required={!isEdit}>
                  <PasswordInput {...field} placeholder="Повторите пароль" />
                </FormItem>
              )} />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4" /> Роль и доступ</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="role" control={control} render={({ field, fieldState }) => (
                <FormItem label="Роль" fieldState={fieldState} required><BaseSelect value={field.value} options={roleOptions} onChange={(v) => field.onChange(v ?? 'VIEWER')} /></FormItem>
              )} />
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
