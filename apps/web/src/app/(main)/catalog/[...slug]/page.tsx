import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import CatalogView from './catalog-view'

interface Category { id: string; name: string; meta?: { title?: string; description?: string } }
interface Settings { storeName: string }

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const categorySlug = slug[slug.length - 1]
  const [category, settings] = await Promise.all([
    serverFetch<Category>(`/categories/${categorySlug}`),
    serverFetch<Settings>('/settings'),
  ])
  const store = settings?.storeName || 'Market'

  if (!category) return { title: `Каталог | ${store}` }

  const title = category.meta?.title || `${category.name} — купить в Бишкеке | ${store}`
  const description = category.meta?.description || `${category.name} в интернет-магазине ${store}. Широкий выбор, доставка по Бишкеку.`

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
  }
}

export default function CatalogPage() {
  return <CatalogView />
}
