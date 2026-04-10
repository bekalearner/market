'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/shared/ui/shadcn/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/shadcn/sheet'
import { SlidersHorizontal } from 'lucide-react'

type FilterWrapperProps = {
  children: ReactNode
}

export function FilterWrapper({ children }: FilterWrapperProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  return (
    <>
      <div className="hidden lg:block mb-4">{children}</div>

      <div className="lg:hidden mb-4">
        <Sheet open={open} onOpenChange={setOpen} modal={false}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Фильтры
            </Button>
          </SheetTrigger>

          {open && (
            <div
              className="fixed inset-0 z-50 bg-black/50 lg:hidden animate-in fade-in-0"
              onClick={() => setOpen(false)}
            />
          )}

          <SheetContent
            side="bottom"
            className="max-h-[85vh] overflow-y-auto rounded-t-2xl"
            onInteractOutside={(e) => e.preventDefault()}
          >
            <SheetHeader className="pb-4">
              <SheetTitle>Фильтры</SheetTitle>
            </SheetHeader>
            <div onSubmit={() => setTimeout(() => setOpen(false), 100)}>
              {children}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
