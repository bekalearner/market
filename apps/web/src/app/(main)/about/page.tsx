import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import AboutView from './about-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `О компании | ${name}`,
    description: `${name} — интернет-магазин товаров для дома. Узнайте больше о нашей компании.`,
  }
}

export default function AboutPage() {
  return <AboutView />
}
