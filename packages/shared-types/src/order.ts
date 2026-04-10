export enum OrderStatus {
  NEW = 'NEW',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  total: number;
  image?: string;
  slug?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  firstName: string;
  lastName?: string;
  phone: string;
  email?: string;
  deliveryMethodId?: string;
  deliveryMethodName?: string;
  deliveryAddress?: string;
  deliveryCost: number;
  paymentMethodId?: string;
  paymentMethodName?: string;
  comment?: string;
  promoCodeId?: string;
  promoCode?: string;
  discount: number;
  subtotal: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}
