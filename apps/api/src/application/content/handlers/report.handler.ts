import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/persistence/prisma/prisma.service';

export interface SalesReportItem {
  productId: string;
  productName: string;
  quantitySold: number;
  totalRevenue: number;
  totalDiscount: number;
}

export interface SalesReport {
  dateFrom: string;
  dateTo: string;
  items: SalesReportItem[];
  totalQuantity: number;
  totalRevenue: number;
  totalDiscount: number;
  ordersCount: number;
}

@Injectable()
export class GetSalesReportHandler {
  constructor(private readonly prisma: PrismaService) {}

  async execute(dateFrom: string, dateTo: string): Promise<SalesReport> {
    const from = new Date(dateFrom); from.setHours(0, 0, 0, 0);
    const to = new Date(dateTo); to.setHours(23, 59, 59, 999);

    const orders = await this.prisma.order.findMany({
      where: { status: 'COMPLETED', createdAt: { gte: from, lte: to } },
      include: { items: true },
    });

    const productMap = new Map<string, SalesReportItem>();

    for (const order of orders) {
      for (const item of order.items) {
        const existing = productMap.get(item.productId);
        if (existing) {
          existing.quantitySold += item.quantity;
          existing.totalRevenue += Number(item.total);
        } else {
          productMap.set(item.productId, {
            productId: item.productId,
            productName: item.name,
            quantitySold: item.quantity,
            totalRevenue: Number(item.total),
            totalDiscount: 0,
          });
        }
      }
    }

    const items = [...productMap.values()].sort((a, b) => b.totalRevenue - a.totalRevenue);
    const totalDiscount = orders.reduce((sum, o) => sum + Number(o.discount), 0);

    return {
      dateFrom, dateTo,
      items,
      totalQuantity: items.reduce((sum, i) => sum + i.quantitySold, 0),
      totalRevenue: items.reduce((sum, i) => sum + i.totalRevenue, 0),
      totalDiscount,
      ordersCount: orders.length,
    };
  }
}
