import { FaqEntity } from '../entities/faq.entity';

export interface FaqListFilter {
  search?: string;
  sort?: string;
  isActive?: boolean;
}

export interface FaqListResult {
  items: FaqEntity[];
  total: number;
}

export interface IFaqRepository {
  findAll(): Promise<FaqEntity[]>;
  findAllActive(): Promise<FaqEntity[]>;
  findAllAdmin(filter: FaqListFilter, page: number, limit: number): Promise<FaqListResult>;
  findById(id: string): Promise<FaqEntity | null>;
  create(entity: Omit<FaqEntity, 'id' | 'createdAt'>): Promise<FaqEntity>;
  update(id: string, entity: Partial<FaqEntity>): Promise<FaqEntity>;
  delete(id: string): Promise<void>;
}

export const FAQ_REPOSITORY = 'IFaqRepository';
