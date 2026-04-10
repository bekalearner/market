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
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  inStock: boolean;
  isDefault: boolean;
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
  variants: ProductVariant[];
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
