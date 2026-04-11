'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { User, UserDataDto } from '@/entities/user'
import { userDefaultValues, userFormSchema, useUserAdd, useUserEdit } from '@/entities/user'
import { FormItem, BaseSelect } from '@/shared/ui/form'
import { authService } from '@/shared/api/auth'
import { ROLE_OPTIONS } from '@/shared/lib/roles'
import { Input } from '@/shared/ui/shadcn/input'
import { PasswordInput } from '@/shared/ui/shadcn/password-input'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save, Shield, KeyRound, Check } from 'lucide-react'


type Props = {
  entity: Nullable<User>
  isSelf?: boolean
  onSuccess: (createdId?: string) => void
  onCancel: () => void
  onResetPassword?: () => void
}

export default function UserSave({ entity, isSelf, onSuccess, onCancel, onResetPassword }: Props) {
  const isEdit = !!entity?.id
  const form = useForm({ resolver: zodResolver(userFormSchema(isEdit)), defaultValues: userDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = useUserAdd()
  const editMutation = useUserEdit()

  // Смена пароля (для себя)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordChanged, setPasswordChanged] = useState(false)

  const handleChangePassword = async () => {
    if (newPassword.length < 6) { toast.error('Минимум 6 символов'); return }
    if (newPassword !== confirmPassword) { toast.error('Пароли не совпадают'); return }
    setChangingPassword(true)
    try {
      await authService.changePassword(oldPassword, newPassword)
      toast.success('Пароль изменён')
      setPasswordChanged(true)
      setShowChangePassword(false)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      toast.error('Неверный текущий пароль')
    } finally {
      setChangingPassword(false)
    }
  }

  useEffect(() => { setFocus('displayName') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      const { confirmPassword: _, password, ...rest } = data
      if (isEdit) {
        await editMutation.mutateAsync({ id: entity!.id, data: rest })
        toast.success('Пользователь обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync({ ...rest, password } as UserDataDto)
        toast.success('Пользователь создан')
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
            <span className="text-sm text-muted-foreground truncate hidden sm:block">
              {isEdit ? `Пользователь: ${entity!.displayName}` : 'Новый пользователь'}
            </span>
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
                <FormItem label="Имя" fieldState={fieldState} required>
                  <Input {...field} placeholder="Иван Петров" />
                </FormItem>
              )} />
              <Controller name="username" control={control} render={({ field, fieldState }) => (
                <FormItem label="Логин" fieldState={fieldState} required>
                  <Input {...field} placeholder="ivan" />
                </FormItem>
              )} />

              {/* Создание — пароль обязателен */}
              {!isEdit && (
                <>
                  <Controller name="password" control={control} render={({ field, fieldState }) => (
                    <FormItem label="Пароль" fieldState={fieldState} required>
                      <PasswordInput {...field} placeholder="Минимум 6 символов" />
                    </FormItem>
                  )} />
                  <Controller name="confirmPassword" control={control} render={({ field, fieldState }) => (
                    <FormItem label="Подтверждение пароля" fieldState={fieldState} required>
                      <PasswordInput {...field} placeholder="Повторите пароль" />
                    </FormItem>
                  )} />
                </>
              )}

              {/* Редактирование себя — смена пароля */}
              {isEdit && isSelf && !passwordChanged && (
                showChangePassword ? (
                  <div className="space-y-3 rounded-lg border p-3">
                    <FormItem label="Текущий пароль">
                      <PasswordInput value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} placeholder="Введите текущий пароль" />
                    </FormItem>
                    <FormItem label="Новый пароль">
                      <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Минимум 6 символов" />
                    </FormItem>
                    <FormItem label="Подтверждение">
                      <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Повторите новый пароль" />
                    </FormItem>
                    <div className="flex gap-2">
                      <Button type="button" size="sm" disabled={changingPassword} onClick={handleChangePassword}>
                        {changingPassword ? 'Сохранение...' : 'Сменить пароль'}
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => { setShowChangePassword(false); setOldPassword(''); setNewPassword(''); setConfirmPassword('') }}>
                        Отмена
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="outline" className="w-full gap-2" onClick={() => setShowChangePassword(true)}>
                    <KeyRound className="h-4 w-4" /> Сменить пароль
                  </Button>
                )
              )}

              {isEdit && isSelf && passwordChanged && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Check className="h-4 w-4" /> Пароль успешно изменён
                </div>
              )}

              {/* Редактирование другого — сброс пароля */}
              {isEdit && !isSelf && onResetPassword && (
                <Button type="button" variant="outline" className="w-full gap-2" onClick={onResetPassword}>
                  <KeyRound className="h-4 w-4" /> Сбросить пароль
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4" /> Роль и доступ
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Controller name="role" control={control} render={({ field, fieldState }) => (
                <FormItem label="Роль" fieldState={fieldState} required>
                  <BaseSelect value={field.value} options={ROLE_OPTIONS} onChange={(v) => field.onChange(v ?? 'SELLER')} />
                </FormItem>
              )} />
              <Controller name="isActive" control={control} render={({ field }) => (
                <div className="flex items-center justify-between">
                  <Label>Активен</Label>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )} />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
