'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Copy, Check } from 'lucide-react'
import { userService } from '@/entities/user'
import { Button } from '@/shared/ui/shadcn/button'
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/shared/ui/shadcn/alert-dialog'

type Props = {
  open: boolean
  userId: string
  userName: string
  onClose: () => void
}

export function ResetPasswordDialog({ open, userId, userName, onClose }: Props) {
  const [tempPassword, setTempPassword] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleReset = async () => {
    setLoading(true)
    try {
      const result = await userService.resetPassword(userId)
      setTempPassword(result.tempPassword)
    } catch {
      toast.error('Ошибка при сбросе пароля')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (!tempPassword) return
    navigator.clipboard.writeText(tempPassword)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClose = () => {
    setTempPassword(null)
    setCopied(false)
    onClose()
  }

  return (
    <AlertDialog open={open} onOpenChange={(v) => { if (!v && !tempPassword) handleClose() }}>
      <AlertDialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => { if (tempPassword) e.preventDefault() }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            {tempPassword ? 'Пароль сброшен' : `Сбросить пароль для ${userName}?`}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-sm text-muted-foreground">
              {tempPassword ? (
                <div className="space-y-3 mt-2">
                  <span>Временный пароль (покажется один раз):</span>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded-md bg-muted px-3 py-2 font-mono text-base tracking-wider">
                      {tempPassword}
                    </code>
                    <Button type="button" variant="outline" size="icon" className="shrink-0" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <span className="text-xs block">Пользователь должен будет сменить пароль при следующем входе.</span>
                </div>
              ) : (
                'Будет сгенерирован временный пароль. Пользователь должен будет сменить его при следующем входе.'
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {tempPassword ? (
            <Button onClick={handleClose}>Готово</Button>
          ) : (
            <>
              <AlertDialogCancel disabled={loading}>Отмена</AlertDialogCancel>
              <Button onClick={handleReset} disabled={loading}>
                {loading ? 'Сброс...' : 'Сбросить'}
              </Button>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
