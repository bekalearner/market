import { OrderEntity } from '../entities/order.entity';

export interface OrderListFilter {
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: string;
}

export interface OrderListResult {
  items: OrderEntity[];
  total: number;
}

export interface IOrderRepository {
  findById(id: string): Promise<OrderEntity | null>;
  findByOrderNumber(orderNumber: string): Promise<OrderEntity | null>;
  findMany(filter: OrderListFilter, page: number, limit: number): Promise<OrderListResult>;
  findByStatus(status: string, limit: number): Promise<OrderEntity[]>;
  create(entity: Omit<OrderEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<OrderEntity>;
  updateStatus(id: string, status: string): Promise<OrderEntity>;
  updateItems(id: string, items: { orderItemId: string; quantity?: number; remove?: boolean }[]): Promise<OrderEntity>;
  countByStatus(): Promise<Record<string, number>>;
  countTodayOrders(): Promise<number>;
  getRevenue(period: 'today' | 'week' | 'month' | 'total'): Promise<number>;
  getLatestOrders(limit: number): Promise<OrderEntity[]>;
}

export const ORDER_REPOSITORY = 'IOrderRepository';
