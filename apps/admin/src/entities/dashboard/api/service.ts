import { api } from '@/shared/api/client'

export type PeriodStats = {
  revenue: number
  discount: number
  netRevenue: number
  orders: number
}

export type DashboardData = {
  stats: {
    totalProducts: number
    activeProducts: number
    outOfStock: number
    totalOrders: number
    newOrders: number
    processingOrders: number
    totalUsers: number
  }
  periods: {
    today: PeriodStats
    last7days: PeriodStats
    last30days: PeriodStats
  }
  ordersCount: Record<string, number>
  recentOrders: {
    id: string
    orderNumber: string
    status: string
    firstName: string
    lastName: string
    phone: string
    total: number
    itemsCount: number
    createdAt: string
  }[]
}

export const dashboardService = {
  get: (): Promise<DashboardData> =>
    api.get('/admin/dashboard').then((r) => r.data.data ?? r.data),
}
