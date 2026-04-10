import { PromoCodeEntity } from '../entities/promo-code.entity';

export interface PromoCodeListFilter {
  search?: string;
  sort?: string;
  isActive?: boolean;
}

export interface PromoCodeListResult {
  items: PromoCodeEntity[];
  total: number;
}

export interface IPromoCodeRepository {
  findById(id: string): Promise<PromoCodeEntity | null>;
  findByCode(code: string): Promise<PromoCodeEntity | null>;
  findMany(page: number, limit: number): Promise<{ items: PromoCodeEntity[]; total: number }>;
  findAllAdmin(filter: PromoCodeListFilter, page: number, limit: number): Promise<PromoCodeListResult>;
  create(entity: Omit<PromoCodeEntity, 'id' | 'createdAt'>): Promise<PromoCodeEntity>;
  update(id: string, entity: Partial<PromoCodeEntity>): Promise<PromoCodeEntity>;
  delete(id: string): Promise<void>;
  incrementUsage(id: string): Promise<void>;
}

export const PROMO_CODE_REPOSITORY = 'IPromoCodeRepository';
