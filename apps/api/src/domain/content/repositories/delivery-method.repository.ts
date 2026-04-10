import { DeliveryMethodEntity } from '../entities/delivery-method.entity';

export interface DeliveryMethodListFilter {
  search?: string;
  sort?: string;
  isActive?: boolean;
}

export interface DeliveryMethodListResult {
  items: DeliveryMethodEntity[];
  total: number;
}

export interface IDeliveryMethodRepository {
  findById(id: string): Promise<DeliveryMethodEntity | null>;
  findAll(activeOnly?: boolean): Promise<DeliveryMethodEntity[]>;
  findAllAdmin(filter: DeliveryMethodListFilter, page: number, limit: number): Promise<DeliveryMethodListResult>;
  create(entity: Omit<DeliveryMethodEntity, 'id'>): Promise<DeliveryMethodEntity>;
  update(id: string, entity: Partial<DeliveryMethodEntity>): Promise<DeliveryMethodEntity>;
  delete(id: string): Promise<void>;
}

export const DELIVERY_METHOD_REPOSITORY = 'IDeliveryMethodRepository';
