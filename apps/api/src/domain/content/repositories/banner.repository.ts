import { BannerEntity } from '../entities/banner.entity';

export interface BannerListFilter {
  search?: string;
  sort?: string;
  type?: string;
}

export interface BannerListResult {
  items: BannerEntity[];
  total: number;
}

export interface IBannerRepository {
  findById(id: string): Promise<BannerEntity | null>;
  findAll(activeOnly?: boolean, type?: string): Promise<BannerEntity[]>;
  findAllAdmin(filter: BannerListFilter, page: number, limit: number): Promise<BannerListResult>;
  create(entity: Omit<BannerEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<BannerEntity>;
  update(id: string, entity: Partial<BannerEntity>): Promise<BannerEntity>;
  delete(id: string): Promise<void>;
  reorder(items: { id: string; sortOrder: number }[]): Promise<void>;
}

export const BANNER_REPOSITORY = 'IBannerRepository';
