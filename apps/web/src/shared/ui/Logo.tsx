'use client'

import Link from 'next/link'

interface LogoProps {
  logoUrl?: string | null
  storeName?: string
  variant?: 'default' | 'light'
  className?: string
}

export function Logo({ logoUrl, storeName = 'Market', variant = 'default', className }: LogoProps) {
  if (logoUrl) {
    return (
      <Link href="/" className={className}>
        <img
          src={logoUrl}
          alt={storeName}
          className="h-8 w-auto object-contain"
        />
      </Link>
    )
  }

  return (
    <Link href="/" className={`text-xl font-black whitespace-nowrap uppercase ${variant === 'light' ? 'text-white' : 'text-foreground'} ${className ?? ''}`}>
      {storeName}
    </Link>
  )
}
