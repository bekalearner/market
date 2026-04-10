'use client'

import { type ReactNode } from 'react'
import type { ControllerFieldState } from 'react-hook-form'
import { cn } from '@/shared/lib/cn'

type FormItemProps = {
  label?: string
  fieldState?: ControllerFieldState
  children: ReactNode
  className?: string
  required?: boolean
}

export function FormItem({ label, fieldState, children, className, required }: FormItemProps) {
  const hasError = fieldState?.invalid
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label className="text-sm font-medium leading-none">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div data-invalid={hasError || undefined}>{children}</div>
      {fieldState?.error?.message && (
        <p className="text-xs text-red-500">{fieldState.error.message}</p>
      )}
    </div>
  )
}
