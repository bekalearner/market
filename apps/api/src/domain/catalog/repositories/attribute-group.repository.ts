import { AttributeGroupEntity } from '../entities/attribute-group.entity';

export interface AttributeGroupListFilter {
  search?: string;
}

export interface IAttributeGroupRepository {
  findMany(filter?: AttributeGroupListFilter, page?: number, limit?: number): Promise<{ items: AttributeGroupEntity[]; total: number }>;
  findById(id: string): Promise<AttributeGroupEntity | null>;
  findBySlug(slug: string): Promise<AttributeGroupEntity | null>;
  findByCategoryId(categoryId: string): Promise<AttributeGroupEntity[]>;
  create(entity: Omit<AttributeGroupEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<AttributeGroupEntity>;
  update(id: string, entity: Partial<AttributeGroupEntity>): Promise<AttributeGroupEntity>;
  delete(id: string): Promise<void>;
  syncCategoryGroups(categoryId: string, groups: { attributeGroupId: string; sortOrder: number }[]): Promise<void>;
  getFilterFacets(categoryId: string, currentFilters?: Record<string, string[]>): Promise<{
    id: string; name: string; slug: string; type: string; unit: string | null;
    values: { value: string; count: number }[];
  }[]>;
}

export const ATTRIBUTE_GROUP_REPOSITORY = 'IAttributeGroupRepository';
