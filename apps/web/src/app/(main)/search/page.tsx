import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import SearchView from './search-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Поиск | ${name}`,
    description: `Поиск товаров в интернет-магазине ${name}.`,
  }
}

export default function SearchPage() {
  return <SearchView />
}
