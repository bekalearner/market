import { Suspense } from 'react'
import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import CatalogRootView from './catalog-root-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Каталог товаров | ${name}`,
    description: `Каталог товаров для дома в интернет-магазине ${name}. Широкий выбор, доставка по Бишкеку.`,
  }
}

export default function CatalogRootPage() {
  return (
    <Suspense>
      <CatalogRootView />
    </Suspense>
  )
}
