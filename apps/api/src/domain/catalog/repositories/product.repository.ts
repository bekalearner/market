import { ProductEntity } from '../entities/product.entity';

export interface ProductListFilter {
  categoryId?: string;
  categoryIds?: string[];

  priceFrom?: number;
  priceTo?: number;
  inStock?: boolean;
  onSale?: boolean;
  labels?: string[];
  search?: string;
  isActive?: boolean;
  attributes?: Record<string, string[]>;
}

export interface ProductListOptions {
  filter?: ProductListFilter;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductListResult {
  items: ProductEntity[];
  total: number;
}

export interface IProductRepository {
  findById(id: string): Promise<ProductEntity | null>;
  findBySlug(slug: string): Promise<ProductEntity | null>;
  findMany(options: ProductListOptions): Promise<ProductListResult>;
  findByIds(ids: string[]): Promise<ProductEntity[]>;
  findHomepage(): Promise<{ hits: ProductEntity[]; recommended: ProductEntity[]; newest: ProductEntity[] }>;
  create(entity: Omit<ProductEntity, 'id' | 'createdAt' | 'updatedAt' | 'categoryId'>): Promise<ProductEntity>;
  update(id: string, entity: Partial<ProductEntity>): Promise<ProductEntity>;
  delete(id: string): Promise<void>;
  hasOrders(id: string): Promise<boolean>;
  search(query: string, page: number, limit: number): Promise<ProductListResult>;
}

export const PRODUCT_REPOSITORY = 'IProductRepository';
