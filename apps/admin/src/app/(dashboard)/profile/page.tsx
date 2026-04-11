'use client'

import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Save, KeyRound, Check, User } from 'lucide-react'
import { authService } from '@/shared/api/auth'
import { ROLE_LABELS } from '@/shared/lib/roles'
import { PasswordInput } from '@/shared/ui/shadcn/password-input'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { FormItem } from '@/shared/ui/form'

export default function ProfilePage() {
  const queryClient = useQueryClient()
  const { data: me, isLoading } = useQuery<{ id: string; username: string; displayName: string; role: string }>({
    queryKey: ['me'],
    queryFn: authService.me,
  })

  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [saving, setSaving] = useState(false)

  const [showPassword, setShowPassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordChanged, setPasswordChanged] = useState(false)

  useEffect(() => {
    if (me) {
      setDisplayName(me.displayName)
      setUsername(me.username)
    }
  }, [me])

  const handleSave = async () => {
    if (!me || !displayName.trim() || !username.trim()) return
    setSaving(true)
    try {
      await authService.updateProfile({ displayName, username })
      queryClient.invalidateQueries({ queryKey: ['me'] })
      toast.success('Профиль обновлён')
    } catch {
      toast.error('Ошибка при сохранении')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (newPassword.length < 6) { toast.error('Минимум 6 символов'); return }
    if (newPassword !== confirmPassword) { toast.error('Пароли не совпадают'); return }
    setChangingPassword(true)
    try {
      await authService.changePassword(oldPassword, newPassword)
      toast.success('Пароль изменён')
      setPasswordChanged(true)
      setShowPassword(false)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      toast.error('Неверный текущий пароль')
    } finally {
      setChangingPassword(false)
    }
  }

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (!me) return null

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <User className="h-5 w-5" /> Мой профиль
      </h1>

      <Card>
        <CardHeader><CardTitle>Личные данные</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <FormItem label="Имя">
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </FormItem>
          <FormItem label="Логин">
            <Input value={username} onChange={(e) => setUsername(e.target.value)} />
          </FormItem>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Label className="text-muted-foreground">Роль:</Label>
              <Badge variant="secondary">{ROLE_LABELS[me.role as keyof typeof ROLE_LABELS] ?? me.role}</Badge>
            </div>
            <Button size="sm" disabled={saving} onClick={handleSave} className="gap-1.5">
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Пароль</CardTitle></CardHeader>
        <CardContent>
          {passwordChanged ? (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <Check className="h-4 w-4" /> Пароль успешно изменён
            </div>
          ) : showPassword ? (
            <div className="space-y-3">
              <FormItem label="Текущий пароль">
                <PasswordInput value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
              </FormItem>
              <FormItem label="Новый пароль">
                <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Минимум 6 символов" />
              </FormItem>
              <FormItem label="Подтверждение">
                <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </FormItem>
              <div className="flex gap-2">
                <Button size="sm" disabled={changingPassword} onClick={handleChangePassword}>
                  {changingPassword ? 'Сохранение...' : 'Сменить пароль'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { setShowPassword(false); setOldPassword(''); setNewPassword(''); setConfirmPassword('') }}>
                  Отмена
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" className="gap-2" onClick={() => setShowPassword(true)}>
              <KeyRound className="h-4 w-4" /> Сменить пароль
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
