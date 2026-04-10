import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import ContactsView from './contacts-view'

interface Settings { storeName: string; phone?: string; address?: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Контакты | ${name}`,
    description: `Свяжитесь с ${name}. ${s?.address ? s.address + '.' : ''} ${s?.phone ? 'Тел: ' + s.phone : ''}`.trim(),
  }
}

export default function ContactsPage() {
  return <ContactsView />
}
