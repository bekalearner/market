'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/shadcn/dialog'
import { cn } from '@/shared/lib/utils'

type DialogOptions = {
  content: ReactNode
  props?: {
    title?: string
    description?: string
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  }
}

type DialogContextValue = {
  open: (options: DialogOptions) => void
  close: () => void
}

const DialogContext = createContext<DialogContextValue | null>(null)

export function useBaseDialog() {
  const ctx = useContext(DialogContext)
  if (!ctx) throw new Error('useBaseDialog must be used within DynamicDialogProvider')
  return ctx
}

const sizeClasses: Record<string, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-2xl',
  full: 'sm:max-w-[90vw]',
}

export function DynamicDialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<DialogOptions | null>(null)

  const open = useCallback((opts: DialogOptions) => setOptions(opts), [])
  const close = useCallback(() => setOptions(null), [])

  const size = options?.props?.size ?? 'lg'

  return (
    <DialogContext.Provider value={{ open, close }}>
      {children}
      <Dialog open={!!options} onOpenChange={(isOpen) => { if (!isOpen) close() }}>
        <DialogContent className={cn('max-h-[85vh] overflow-hidden p-0', sizeClasses[size])}>
          {options?.props?.title && (
            <DialogHeader className="px-6 pt-6">
              <DialogTitle>{options.props.title}</DialogTitle>
            </DialogHeader>
          )}
          <div className="max-h-[calc(85vh-80px)] overflow-y-auto px-6 pb-6">
            {options?.content}
          </div>
        </DialogContent>
      </Dialog>
    </DialogContext.Provider>
  )
}
