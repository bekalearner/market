import { Injectable } from '@nestjs/common';
import { Order as PrismaOrder, OrderItem as PrismaOrderItem, DeliveryMethod as PrismaDeliveryMethod, PaymentMethod as PrismaPaymentMethod, PromoCode as PrismaPromoCode, OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IOrderRepository, OrderListFilter, OrderListResult } from '../../../domain/ordering/repositories/order.repository';
import { OrderEntity, OrderItemEntity } from '../../../domain/ordering/entities/order.entity';

type OrderWithRelations = PrismaOrder & {
  items: PrismaOrderItem[];
  deliveryMethod?: PrismaDeliveryMethod | null;
  paymentMethod?: PrismaPaymentMethod | null;
  promoCodeRef?: PrismaPromoCode | null;
};

@Injectable()
export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  private readonly includeItems = {
    items: {
      orderBy: { id: 'asc' as const },
      include: { product: { select: { slug: true, images: { where: { isPrimary: true }, take: 1 } } } },
    },
    deliveryMethod: true,
    paymentMethod: true,
    promoCodeRef: true,
  };

  private toEntity(data: OrderWithRelations): OrderEntity {
    return new OrderEntity(
      data.id, data.orderNumber, data.status,
      data.firstName, data.lastName, data.phone, data.email,
      data.deliveryMethodId, data.deliveryMethodName || data.deliveryMethod?.name || null,
      data.deliveryAddress, Number(data.deliveryCost),
      data.paymentMethodId, data.paymentMethodName || data.paymentMethod?.name || null,
      data.comment, data.promoCodeId, data.promoCode || data.promoCodeRef?.code || null,
      Number(data.discount), Number(data.subtotal), Number(data.total),
      (data.items || []).map((i) => new OrderItemEntity(
        i.id, i.productId, i.name,
        Number(i.price), i.quantity, Number(i.total),
      )),
      data.createdAt, data.updatedAt,
    );
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: this.includeItems });
    return order ? this.toEntity(order) : null;
  }

  async findByOrderNumber(orderNumber: string) {
    const order = await this.prisma.order.findUnique({ where: { orderNumber }, include: this.includeItems });
    return order ? this.toEntity(order) : null;
  }

  async findMany(filter: OrderListFilter, page: number, limit: number): Promise<OrderListResult> {
    const where: Prisma.OrderWhereInput = {};
    if (filter.status) where.status = filter.status as OrderStatus;
    if (filter.dateFrom || filter.dateTo) {
      where.createdAt = {};
      if (filter.dateFrom) where.createdAt.gte = new Date(filter.dateFrom);
      if (filter.dateTo) { const d = new Date(filter.dateTo); d.setHours(23, 59, 59, 999); where.createdAt.lte = d; }
    }
    if (filter.search) {
      where.OR = [
        { orderNumber: { contains: filter.search, mode: 'insensitive' } },
        { phone: { contains: filter.search } },
        { firstName: { contains: filter.search, mode: 'insensitive' } },
        { lastName: { contains: filter.search, mode: 'insensitive' } },
      ];
    }
    let orderBy: Prisma.OrderOrderByWithRelationInput = { createdAt: 'desc' };
    if (filter.sort === 'oldest') orderBy = { createdAt: 'asc' };
    else if (filter.sort === 'total_desc') orderBy = { total: 'desc' };
    else if (filter.sort === 'total_asc') orderBy = { total: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy,
        include: { items: { orderBy: { id: 'asc' } }, deliveryMethod: true, paymentMethod: true, promoCodeRef: true },
      }),
      this.prisma.order.count({ where }),
    ]);
    return { items: items.map((o) => this.toEntity(o)), total };
  }

  async findByStatus(status: string, limit: number) {
    const orders = await this.prisma.order.findMany({
      where: { status: status as OrderStatus },
      take: limit, orderBy: { createdAt: 'desc' },
      include: { items: { orderBy: { id: 'asc' } }, deliveryMethod: true, paymentMethod: true },
    });
    return orders.map((o) => this.toEntity(o));
  }

  async create(entity: Omit<OrderEntity, 'id' | 'createdAt' | 'updatedAt'>) {
    const order = await this.prisma.order.create({
      data: {
        orderNumber: entity.orderNumber, status: entity.status,
        firstName: entity.firstName, lastName: entity.lastName,
        phone: entity.phone, email: entity.email,
        deliveryMethodId: entity.deliveryMethodId,
        deliveryAddress: entity.deliveryAddress,
        deliveryCost: entity.deliveryCost,
        paymentMethodId: entity.paymentMethodId,
        comment: entity.comment,
        promoCodeId: entity.promoCodeId,
        discount: entity.discount, subtotal: entity.subtotal, total: entity.total,
        items: {
          create: entity.items.map((i) => ({
            productId: i.productId,
            name: i.name,
            price: i.price, quantity: i.quantity, total: i.total,
          })),
        },
      },
      include: this.includeItems,
    });
    return this.toEntity(order);
  }

  async updateStatus(id: string, status: string) {
    const order = await this.prisma.order.update({
      where: { id }, data: { status: status as OrderStatus },
      include: this.includeItems,
    });
    return this.toEntity(order as OrderWithRelations);
  }

  async updateItems(id: string, items: { orderItemId: string; quantity?: number; remove?: boolean }[]) {
    for (const item of items) {
      if (item.remove) {
        await this.prisma.orderItem.delete({ where: { id: item.orderItemId } });
      } else if (item.quantity !== undefined) {
        const orderItem = await this.prisma.orderItem.findUnique({ where: { id: item.orderItemId } });
        if (orderItem) {
          await this.prisma.orderItem.update({
            where: { id: item.orderItemId },
            data: { quantity: item.quantity, total: Number(orderItem.price) * item.quantity },
          });
        }
      }
    }
    const order = await this.prisma.order.findUnique({ where: { id }, include: this.includeItems });
    if (order) {
      const subtotal = order.items.reduce((sum, i) => sum + Number(i.total), 0);
      const total = subtotal - Number(order.discount) + Number(order.deliveryCost);
      await this.prisma.order.update({
        where: { id },
        data: { subtotal, total: Math.max(0, total) },
      });
    }
    const updated = await this.prisma.order.findUnique({ where: { id }, include: this.includeItems });
    return this.toEntity(updated!);
  }

  async countByStatus() {
    const counts = await this.prisma.order.groupBy({ by: ['status'], _count: true });
    const result: Record<string, number> = { NEW: 0, PROCESSING: 0, COMPLETED: 0, CANCELLED: 0 };
    for (const c of counts) { result[c.status] = c._count; }
    result.total = Object.values(result).reduce((a, b) => a + b, 0);
    return result;
  }

  async countTodayOrders() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `ORD-${date}-`;
    const last = await this.prisma.order.findFirst({
      where: { orderNumber: { startsWith: prefix } },
      orderBy: { orderNumber: 'desc' },
      select: { orderNumber: true },
    });
    if (!last) return 0;
    const seq = parseInt(last.orderNumber.slice(prefix.length), 10);
    return isNaN(seq) ? 0 : seq;
  }

  async getRevenue(period: 'today' | 'week' | 'month' | 'total') {
    const where: Prisma.OrderWhereInput = { status: 'COMPLETED' };
    const now = new Date();
    if (period === 'today') {
      const start = new Date(now); start.setHours(0, 0, 0, 0);
      where.createdAt = { gte: start };
    } else if (period === 'week') {
      const start = new Date(now); start.setDate(start.getDate() - 7);
      where.createdAt = { gte: start };
    } else if (period === 'month') {
      const start = new Date(now); start.setMonth(start.getMonth() - 1);
      where.createdAt = { gte: start };
    }
    const result = await this.prisma.order.aggregate({ where, _sum: { total: true } });
    return Number(result._sum.total) || 0;
  }

  async getLatestOrders(limit: number) {
    const orders = await this.prisma.order.findMany({
      take: limit, orderBy: { createdAt: 'desc' },
      include: { items: { orderBy: { id: 'asc' } } },
    });
    return orders.map((o) => this.toEntity(o));
  }
}
