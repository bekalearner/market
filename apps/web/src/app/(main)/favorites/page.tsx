import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import FavoritesView from './favorites-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Избранное | ${name}`,
  }
}

export default function FavoritesPage() {
  return <FavoritesView />
}
