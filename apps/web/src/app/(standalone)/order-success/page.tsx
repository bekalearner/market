import { Suspense } from 'react'
import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import OrderSuccessView from './order-success-view'

interface Settings { storeName: string }

export async function generateMetadata(): Promise<Metadata> {
  const s = await serverFetch<Settings>('/settings')
  const name = s?.storeName || 'Market'
  return {
    title: `Заказ оформлен | ${name}`,
    description: `Статус вашего заказа в интернет-магазине ${name}`,
  }
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Загрузка...</div>}>
      <OrderSuccessView />
    </Suspense>
  )
}
