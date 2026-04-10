import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { ORDER_REPOSITORY } from '../../../domain/ordering/repositories/order.repository';
import type { IOrderRepository, OrderListFilter } from '../../../domain/ordering/repositories/order.repository';
import { OrderNotFoundException } from '../../../domain/ordering/exceptions/order-not-found.exception';
import { OrderEntity, OrderStatusType } from '../../../domain/ordering/entities/order.entity';
import { TelegramNotifierService } from '../../../infrastructure/telegram/telegram-notifier.service';
import { OrderCalculationService } from '../services/order-calculation.service';
import { CreateOrderDto } from '../../../presentation/dto/order.dto';

@Injectable()
export class CreateOrderHandler {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepo: IOrderRepository,
    private readonly calculator: OrderCalculationService,
    private readonly telegram: TelegramNotifierService,
  ) {}

  async execute(data: CreateOrderDto) {
    const { items, subtotal } = await this.calculator.calculateItems(
      data.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
    );

    const { discount, promoCodeId, promoCode } = await this.calculator.applyPromoCode(data.promoCode, subtotal);
    const { deliveryCost, deliveryMethodName } = await this.calculator.resolveDelivery(data.deliveryMethodId, subtotal);
    const paymentMethodName = await this.calculator.resolvePayment(data.paymentMethodId);

    const total = Math.max(0, subtotal - discount + deliveryCost);

    const todayCount = await this.orderRepo.countTodayOrders();
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `ORD-${date}-${String(todayCount + 1).padStart(3, '0')}`;

    const order = await this.orderRepo.create({
      orderNumber, status: 'NEW',
      firstName: data.firstName, lastName: data.lastName || '',
      phone: data.phone, email: data.email || null,
      deliveryMethodId: data.deliveryMethodId || null,
      deliveryMethodName, deliveryAddress: data.deliveryAddress || null,
      deliveryCost, paymentMethodId: data.paymentMethodId || null,
      paymentMethodName, comment: data.comment || null,
      promoCodeId, promoCode, discount, subtotal, total,
      items,
    } as Omit<OrderEntity, 'id' | 'createdAt' | 'updatedAt'>);

    this.telegram.sendOrderNotification({
      id: order.id, orderNumber: order.orderNumber,
      firstName: order.firstName, lastName: order.lastName,
      phone: order.phone, email: order.email,
      items: order.items.map((i) => ({ name: i.variantName ? `${i.name} (${i.variantName})` : i.name, quantity: i.quantity, total: i.total })),
      deliveryMethodName, deliveryCost, paymentMethodName, promoCode,
      discount, subtotal, total: order.total, comment: order.comment,
    });

    return { orderNumber: order.orderNumber, total: order.total };
  }
}

@Injectable()
export class GetOrderHandler {
  constructor(@Inject(ORDER_REPOSITORY) private readonly repo: IOrderRepository) {}

  async execute(idOrNumber: string, phone?: string) {
    let order: OrderEntity | null;
    if (idOrNumber.startsWith('ORD-')) {
      order = await this.repo.findByOrderNumber(idOrNumber);
      if (order && phone && order.phone.replace(/\D/g, '') !== phone.replace(/\D/g, '')) {
        throw new OrderNotFoundException(idOrNumber);
      }
    } else {
      order = await this.repo.findById(idOrNumber);
    }
    if (!order) throw new OrderNotFoundException(idOrNumber);
    return order;
  }
}

@Injectable()
export class ListOrdersHandler {
  constructor(@Inject(ORDER_REPOSITORY) private readonly repo: IOrderRepository) {}
  async execute(filter: OrderListFilter, page: number = 1, limit: number = 20) {
    const result = await this.repo.findMany(filter, page, limit);
    return { ...result, page, limit };
  }
}

@Injectable()
export class UpdateOrderStatusHandler {
  constructor(@Inject(ORDER_REPOSITORY) private readonly repo: IOrderRepository) {}
  async execute(id: string, status: string) {
    const order = await this.repo.findById(id);
    if (!order) throw new OrderNotFoundException(id);
    order.changeStatus(status as OrderStatusType);
    return this.repo.updateStatus(id, status);
  }
}

@Injectable()
export class EditOrderItemsHandler {
  constructor(@Inject(ORDER_REPOSITORY) private readonly repo: IOrderRepository) {}
  async execute(id: string, items: { orderItemId: string; quantity?: number; remove?: boolean }[]) {
    const order = await this.repo.findById(id);
    if (!order) throw new OrderNotFoundException(id);
    if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
      throw new BadRequestException('Нельзя редактировать завершённый или отменённый заказ');
    }
    return this.repo.updateItems(id, items);
  }
}
