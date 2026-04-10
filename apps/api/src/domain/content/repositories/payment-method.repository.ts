import { PaymentMethodEntity } from '../entities/payment-method.entity';

export interface PaymentMethodListFilter {
  search?: string;
  sort?: string;
  isActive?: boolean;
}

export interface PaymentMethodListResult {
  items: PaymentMethodEntity[];
  total: number;
}

export interface IPaymentMethodRepository {
  findById(id: string): Promise<PaymentMethodEntity | null>;
  findAll(activeOnly?: boolean): Promise<PaymentMethodEntity[]>;
  findAllAdmin(filter: PaymentMethodListFilter, page: number, limit: number): Promise<PaymentMethodListResult>;
  create(entity: Omit<PaymentMethodEntity, 'id'>): Promise<PaymentMethodEntity>;
  update(id: string, entity: Partial<PaymentMethodEntity>): Promise<PaymentMethodEntity>;
  delete(id: string): Promise<void>;
}

export const PAYMENT_METHOD_REPOSITORY = 'IPaymentMethodRepository';
