import { InvalidStatusTransitionException } from '../exceptions/invalid-status-transition.exception';

export class OrderItemEntity {
  constructor(
    public readonly id: string,
    public readonly productId: string,
    public readonly variantId: string | null,
    public name: string,
    public variantName: string | null,
    public price: number,
    public quantity: number,
    public total: number,
  ) {}
}

export type OrderStatusType = 'NEW' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

const ALLOWED_TRANSITIONS: Record<OrderStatusType, OrderStatusType[]> = {
  NEW: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export class OrderEntity {
  constructor(
    public readonly id: string,
    public readonly orderNumber: string,
    public status: OrderStatusType,
    public firstName: string,
    public lastName: string | null,
    public phone: string,
    public email: string | null,
    public deliveryMethodId: string | null,
    public deliveryMethodName: string | null,
    public deliveryAddress: string | null,
    public deliveryCost: number,
    public paymentMethodId: string | null,
    public paymentMethodName: string | null,
    public comment: string | null,
    public promoCodeId: string | null,
    public promoCode: string | null,
    public discount: number,
    public subtotal: number,
    public total: number,
    public items: OrderItemEntity[],
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  changeStatus(newStatus: OrderStatusType): void {
    const allowed = ALLOWED_TRANSITIONS[this.status];
    if (!allowed.includes(newStatus)) {
      throw new InvalidStatusTransitionException(this.status, newStatus);
    }
    this.status = newStatus;
  }

  recalculateTotals(): void {
    this.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
    this.total = this.subtotal - this.discount + this.deliveryCost;
    if (this.total < 0) this.total = 0;
  }
}

