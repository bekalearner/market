'use client'

import Link from 'next/link'

interface LogoProps {
  logoUrl?: string | null
  storeName?: string
  collapsed?: boolean
}

export function Logo({ logoUrl, storeName = 'Market', collapsed }: LogoProps) {
  if (collapsed) {
    if (logoUrl) {
      return (
        <Link href="/" className="py-2">
          <img src={logoUrl} alt={storeName} className="h-8 w-8 object-contain" />
        </Link>
      )
    }
    return <Link href="/" className="text-xl font-black py-2 text-primary">{storeName[0]}</Link>
  }

  if (logoUrl) {
    return (
      <Link href="/" className="py-1">
        <img src={logoUrl} alt={storeName} className="h-7 w-auto object-contain" />
      </Link>
    )
  }

  return (
    <Link href="/" className="text-xl font-black py-1 uppercase">
      {storeName}
    </Link>
  )
}
