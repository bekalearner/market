import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import DeliveryView from './delivery-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Доставка и оплата | ${name}`,
    description: `Условия доставки и способы оплаты в интернет-магазине ${name}.`,
  }
}

export default function DeliveryPage() {
  return <DeliveryView />
}
