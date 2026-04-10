'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload, X, Loader2, Star } from 'lucide-react'
import { uploadService } from '@/shared/api/upload'
import { cn } from '@/shared/lib/utils'

export interface GalleryImage {
  url: string
  alt?: string
  sortOrder: number
  isPrimary: boolean
}

interface ImageGalleryUploadProps {
  value: GalleryImage[]
  onChange: (images: GalleryImage[]) => void
}

export function ImageGalleryUpload({ value, onChange }: ImageGalleryUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const upload = useCallback(async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))
    if (!imageFiles.length) return
    setUploading(true)
    try {
      const results = await uploadService.multiple(imageFiles)
      const newImages: GalleryImage[] = results.map((r, i) => ({
        url: r.url,
        alt: '',
        sortOrder: value.length + i,
        isPrimary: value.length === 0 && i === 0,
      }))
      onChange([...value, ...newImages])
    } catch {
      // silent
    } finally {
      setUploading(false)
    }
  }, [value, onChange])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files?.length) upload(e.dataTransfer.files)
  }, [upload])

  const remove = (index: number) => {
    const next = value.filter((_, i) => i !== index)
    if (next.length && !next.some((img) => img.isPrimary)) {
      next[0].isPrimary = true
    }
    onChange(next)
  }

  const setPrimary = (index: number) => {
    onChange(value.map((img, i) => ({ ...img, isPrimary: i === index })))
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {value.map((img, i) => (
          <div key={`${img.url}-${i}`} className="relative aspect-square rounded-lg border overflow-hidden bg-muted group">
            <img src={img.url} alt={img.alt || ''} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setPrimary(i)}
              className={cn(
                'absolute top-1.5 left-1.5 rounded-full p-1 transition-opacity',
                img.isPrimary ? 'bg-yellow-400 text-white opacity-100' : 'bg-black/60 text-white opacity-0 group-hover:opacity-100',
              )}
              title="Сделать основным"
            >
              <Star className="h-3 w-3" fill={img.isPrimary ? 'currentColor' : 'none'} />
            </button>
            {img.isPrimary && (
              <span className="absolute bottom-1.5 left-1.5 text-[10px] bg-yellow-400 text-white px-1.5 py-0.5 rounded font-medium">Главное</span>
            )}
          </div>
        ))}

        {/* Add button */}
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          className={cn(
            'flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed cursor-pointer transition-colors',
            dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50',
          )}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          ) : (
            <>
              <Upload className="h-6 w-6 text-muted-foreground mb-1" />
              <span className="text-[10px] text-muted-foreground">Добавить</span>
            </>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = '' }}
      />
    </div>
  )
}
