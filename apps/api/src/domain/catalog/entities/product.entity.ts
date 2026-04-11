export class ProductImageEntity {
  constructor(
    public readonly id: string,
    public readonly url: string,
    public readonly alt: string | null,
    public readonly sortOrder: number,
    public readonly isPrimary: boolean,
  ) {}
}

export class ProductAttributeEntity {
  constructor(
    public readonly id: string,
    public readonly attributeGroupId: string | null,
    public readonly name: string,
    public readonly value: string,
    public readonly unit: string | null,
    public readonly sortOrder: number,
  ) {}
}

export type ProductLabel = 'NEW' | 'HIT' | 'SALE';

export interface ProductCategory {
  id: string;
  name: string;
  slug?: string;
}

export interface SeoMeta {
  title?: string | null;
  description?: string | null;
}

export class ProductEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public slug: string,
    public category: ProductCategory,
    public description: string | null,
    public price: number,
    public oldPrice: number | null,
    public inStock: boolean,
    public labels: ProductLabel[],
    public sortOrder: number,
    public isActive: boolean,
    public meta: SeoMeta,
    public images: ProductImageEntity[],
    public attributes: ProductAttributeEntity[],
    public relatedProductIds: string[],
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  get categoryId(): string { return this.category.id; }

  deactivate(): void {
    this.isActive = false;
  }
}
