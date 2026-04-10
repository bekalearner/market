'use client'

import { cloneElement, isValidElement, type PropsWithChildren, type ReactElement } from 'react'
import type { ControllerFieldState } from 'react-hook-form'
import { Label } from '@/shared/ui/shadcn/label'
import { cn } from '@/shared/lib/utils'

type Props = {
  fieldState?: ControllerFieldState
  label?: string
  required?: boolean
  className?: string
} & PropsWithChildren

export function FormItem({ fieldState, label, required, className, children }: Props) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
      )}
      {isValidElement(children)
        ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-invalid': fieldState?.invalid })
        : children}
      {fieldState?.invalid && fieldState?.error?.message && (
        <p className="text-sm text-destructive">{fieldState.error.message}</p>
      )}
    </div>
  )
}
