export enum ProductLabel {
  NEW = 'NEW',
  HIT = 'HIT',
  SALE = 'SALE',
}

export interface ProductImage {
  id: string;
  url: string;
  alt?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductAttribute {
  id: string;
  attributeGroupId?: string | null;
  name: string;
  value: string;
  unit?: string | null;
  sortOrder: number;
}

export interface SeoMeta {
  title?: string;
  description?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  oldPrice?: number;
  inStock: boolean;
  labels: ProductLabel[];
  sortOrder: number;
  isActive: boolean;
  meta?: SeoMeta;
  category: { id: string; name: string; slug?: string };
  images: ProductImage[];
  attributes: ProductAttribute[];
  relatedProductIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  oldPrice?: number;
  inStock: boolean;
  labels: ProductLabel[];
  image?: ProductImage;
  category: { id: string; name: string };
  isActive: boolean;
}
