import type { SeoMeta } from './product';

export interface Category {
  id: string;
  parentId?: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  meta?: SeoMeta;
  children: Category[];
  attributeGroupIds?: string[];
  productsCount?: number;
  createdAt: string;
  updatedAt: string;
}
