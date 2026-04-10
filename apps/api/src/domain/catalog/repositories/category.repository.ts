import { CategoryEntity } from '../entities/category.entity';

export interface CategoryListFilter {
  search?: string;
  parentId?: string | null;
}

export interface ICategoryRepository {
  findById(id: string): Promise<CategoryEntity | null>;
  findBySlug(slug: string): Promise<CategoryEntity | null>;
  findTree(): Promise<CategoryEntity[]>;
  findFlat(filter?: CategoryListFilter): Promise<CategoryEntity[]>;
  findChildrenIds(parentId: string): Promise<string[]>;
  create(entity: Omit<CategoryEntity, 'id' | 'createdAt' | 'updatedAt' | 'children'>): Promise<CategoryEntity>;
  update(id: string, entity: Partial<CategoryEntity>): Promise<CategoryEntity>;
  delete(id: string): Promise<void>;
  hasProducts(id: string): Promise<boolean>;
  reorder(items: { id: string; sortOrder: number }[]): Promise<void>;
  countProducts(id: string): Promise<number>;
}

export const CATEGORY_REPOSITORY = 'ICategoryRepository';
