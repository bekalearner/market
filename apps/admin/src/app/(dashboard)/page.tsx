'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDashboardQuery } from '@/entities/dashboard'
import { api } from '@/shared/api/client'
import { Page } from '@/widgets'
import Link from 'next/link'
import { Package, ShoppingCart, TrendingUp, Users, ArrowUpRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { ChartContainer, ChartTooltip } from '@/shared/ui/shadcn/chart'
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { statusLabels } from '@/entities/order/columns'

const chartConfig = {
  revenue: { label: 'Выручка', color: 'hsl(var(--primary))' },
  discount: { label: 'Скидки', color: 'hsl(0 84% 60%)' },
}

const CHART_PERIODS = [
  { value: 'week', label: 'Неделя' },
  { value: 'month', label: 'Месяц' },
  { value: 'year', label: 'Год' },
  { value: '5years', label: '5 лет' },
]

type ChartDataItem = { label: string; revenue: number; discount: number; orders: number }

function fmt(n: number): string { return n.toLocaleString('ru-RU') }

export default function DashboardPage() {
  const { data, isLoading } = useDashboardQuery()
  const [chartPeriod, setChartPeriod] = useState('week')

  const { data: chartData = [] } = useQuery<ChartDataItem[]>({
    queryKey: ['dashboard-chart', chartPeriod],
    queryFn: () => api.get('/admin/dashboard/chart', { params: { period: chartPeriod } }).then((r) => r.data.data ?? r.data),
  })

  if (isLoading) return <div className="space-y-6"><div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-64" /></div>

  const s = data?.stats
  const p = data?.periods

  return (
    <Page title="Главная">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={ShoppingCart} label="Заказов" value={fmt(s?.totalOrders ?? 0)} sub={`${s?.newOrders ?? 0} новых`} color="text-blue-500" bg="bg-blue-500/10" />
        <StatCard icon={TrendingUp} label="Выручка (чистая)" value={`${fmt(p?.last30days?.netRevenue ?? 0)} сом`} sub="За 30 дней" color="text-green-500" bg="bg-green-500/10" />
        <StatCard icon={Package} label="Товаров" value={fmt(s?.totalProducts ?? 0)} sub={`${s?.outOfStock ?? 0} нет в наличии`} color="text-orange-500" bg="bg-orange-500/10" />
        <StatCard icon={Users} label="Пользователей" value={fmt(s?.totalUsers ?? 0)} color="text-violet-500" bg="bg-violet-500/10" />
      </div>

      {/* Revenue chart + Order status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Выручка</CardTitle>
            <div className="flex gap-1">
              {CHART_PERIODS.map((cp) => (
                <Button
                  key={cp.value}
                  variant={chartPeriod === cp.value ? 'default' : 'ghost'}
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setChartPeriod(cp.value)}
                >
                  {cp.label}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} className="fill-muted-foreground" interval={chartData.length > 15 ? Math.floor(chartData.length / 10) : 0} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}к` : String(v)} className="fill-muted-foreground" />
                  <ChartTooltip content={<RevenueTooltip />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="discount" fill="var(--color-discount)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Заказы по статусу</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {data?.ordersCount && Object.entries(data.ordersCount)
              .filter(([k]) => k !== 'total')
              .map(([status, count]) => {
                const sm = statusLabels[status]
                return (
                  <div key={status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${sm?.className || 'bg-gray-400'}`} />
                      <span className="text-sm">{sm?.label || status}</span>
                    </div>
                    <span className="text-sm font-medium">{count}</span>
                  </div>
                )
              })
            }
            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-sm font-medium">Всего</span>
              <span className="text-sm font-bold">{data?.ordersCount?.total ?? 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Period breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Сегодня', data: p?.today },
          { label: 'Последние 7 дней', data: p?.last7days },
          { label: 'Последние 30 дней', data: p?.last30days },
        ].map(({ label, data: pd }) => (
          <Card key={label}>
            <CardContent className="p-4 space-y-2">
              <p className="text-sm font-medium mb-2">{label}</p>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Выручка</span>
                <span className="font-medium">{fmt(pd?.revenue ?? 0)} сом</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Скидки</span>
                <span className="text-red-500">{pd?.discount ? `−${fmt(pd.discount)} сом` : '0 сом'}</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-2">
                <span className="font-medium">Чистая выручка</span>
                <span className="font-bold">{fmt(pd?.netRevenue ?? 0)} сом</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Заказов</span>
                <span>{pd?.orders ?? 0}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent orders */}
      {data?.recentOrders && data.recentOrders.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Последние заказы</CardTitle>
            <Link href="/orders" className="text-sm text-primary hover:underline flex items-center gap-1">Все заказы <ArrowUpRight className="h-3 w-3" /></Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.recentOrders.map((order) => (
                <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/30 transition-colors">
                  <div>
                    <span className="font-medium text-sm">{order.orderNumber}</span>
                    <p className="text-xs text-muted-foreground">{order.firstName} {order.lastName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{fmt(order.total)} сом</span>
                    <Badge className={statusLabels[order.status]?.className}>{statusLabels[order.status]?.label}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </Page>
  )
}

function StatCard({ icon: Icon, label, value, sub, color, bg }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; sub?: string; color: string; bg: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`rounded-lg p-2.5 ${bg}`}><Icon className={`h-5 w-5 ${color}`} /></div>
        </div>
      </CardContent>
    </Card>
  )
}

function RevenueTooltip({ active, payload, label }: { active?: boolean; payload?: { value?: number; name?: string; color?: string; payload?: Record<string, unknown> }[]; label?: string }) {
  if (!active || !payload?.length) return null
  const orders = (payload[0]?.payload?.orders as number) ?? 0
  return (
    <div className="rounded-lg border bg-background px-3 py-2 text-sm shadow-md">
      <div className="mb-1 font-medium">{label} &middot; {orders} заказов</div>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground">{entry.name === 'revenue' ? 'Выручка' : 'Скидки'}</span>
          </div>
          <span className="font-medium">{fmt(entry.value ?? 0)} сом</span>
        </div>
      ))}
    </div>
  )
}
