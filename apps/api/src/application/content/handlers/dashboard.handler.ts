import { Injectable, Inject } from '@nestjs/common';
import { ORDER_REPOSITORY } from '../../../domain/ordering/repositories/order.repository';
import type { IOrderRepository } from '../../../domain/ordering/repositories/order.repository';
import { RedisService } from '../../../infrastructure/cache/redis.service';
import { PrismaService } from '../../../infrastructure/persistence/prisma/prisma.service';
import { CACHE_TTL } from '../../../shared/utils';

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function localMonthStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

@Injectable()
export class GetDashboardHandler {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepo: IOrderRepository,
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  async execute() {
    const cached = await this.redis.get('dashboard');
    if (cached) return cached;

    const [
      ordersCount, productsTotal, productsActive, productsOutOfStock,
      totalUsers, latestOrders,
      periodToday, period7d, period30d,
    ] = await Promise.all([
      this.orderRepo.countByStatus(),
      this.prisma.product.count(),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.count({ where: { isActive: true, inStock: false } }),
      this.prisma.user.count(),
      this.orderRepo.getLatestOrders(5),
      this.getPeriodStats(0),
      this.getPeriodStats(7),
      this.getPeriodStats(30),
    ]);

    const result = {
      stats: {
        totalProducts: productsTotal, activeProducts: productsActive, outOfStock: productsOutOfStock,
        totalOrders: ordersCount.total ?? 0, newOrders: ordersCount.NEW ?? 0,
        processingOrders: ordersCount.PROCESSING ?? 0, totalUsers,
      },
      periods: { today: periodToday, last7days: period7d, last30days: period30d },
      ordersCount,
      recentOrders: latestOrders.map((o) => ({
        id: o.id, orderNumber: o.orderNumber, status: o.status,
        firstName: o.firstName, lastName: o.lastName, phone: o.phone,
        total: o.total, itemsCount: o.items.length, createdAt: o.createdAt,
      })),
    };

    await this.redis.set('dashboard', result, CACHE_TTL.dashboard);
    return result;
  }

  async getChartData(period: string) {
    const now = new Date();
    let start: Date;
    let groupBy: 'day' | 'month';

    switch (period) {
      case 'month':
        start = new Date(now); start.setDate(start.getDate() - 30); groupBy = 'day'; break;
      case 'year':
        start = new Date(now); start.setFullYear(start.getFullYear() - 1); groupBy = 'month'; break;
      case '5years':
        start = new Date(now); start.setFullYear(start.getFullYear() - 5); groupBy = 'month'; break;
      default:
        start = new Date(now); start.setDate(start.getDate() - 7); groupBy = 'day'; break;
    }
    start.setHours(0, 0, 0, 0);
    const end = new Date(now); end.setHours(23, 59, 59, 999);

    const orders = await this.prisma.order.findMany({
      where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
      select: { total: true, discount: true, createdAt: true },
    });

    if (groupBy === 'day') {
      const dayMap = new Map<string, { revenue: number; discount: number; orders: number }>();
      const d = new Date(start);
      while (d <= end) {
        dayMap.set(localDateStr(d), { revenue: 0, discount: 0, orders: 0 });
        d.setDate(d.getDate() + 1);
      }
      for (const o of orders) {
        const key = localDateStr(o.createdAt);
        const entry = dayMap.get(key);
        if (entry) { entry.revenue += Number(o.total); entry.discount += Number(o.discount); entry.orders++; }
      }
      return [...dayMap.entries()].map(([date, v]) => ({
        label: new Date(date + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        ...v,
      }));
    }

    const monthMap = new Map<string, { revenue: number; discount: number; orders: number }>();
    const d = new Date(start.getFullYear(), start.getMonth(), 1);
    const endMonth = new Date(end.getFullYear(), end.getMonth(), 1);
    while (d <= endMonth) {
      monthMap.set(localMonthStr(d), { revenue: 0, discount: 0, orders: 0 });
      d.setMonth(d.getMonth() + 1);
    }
    for (const o of orders) {
      const key = localMonthStr(o.createdAt);
      const entry = monthMap.get(key);
      if (entry) { entry.revenue += Number(o.total); entry.discount += Number(o.discount); entry.orders++; }
    }
    return [...monthMap.entries()].map(([month, v]) => {
      const [y, m] = month.split('-');
      const opts: Intl.DateTimeFormatOptions = { month: 'short' };
      if (period === '5years' || period === 'year') opts.year = '2-digit';
      return { label: new Date(Number(y), Number(m) - 1).toLocaleDateString('ru-RU', opts), ...v };
    });
  }

  private async getPeriodStats(daysAgo: number) {
    const start = new Date();
    if (daysAgo > 0) start.setDate(start.getDate() - daysAgo);
    start.setHours(0, 0, 0, 0);
    const agg = await this.prisma.order.aggregate({
      where: { status: 'COMPLETED', createdAt: { gte: start } },
      _sum: { total: true, discount: true, subtotal: true }, _count: true,
    });
    return { revenue: Number(agg._sum.subtotal ?? 0), discount: Number(agg._sum.discount ?? 0), netRevenue: Number(agg._sum.total ?? 0), orders: agg._count };
  }
}
