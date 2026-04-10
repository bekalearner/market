import type { SeoMeta } from './product.entity';

export class CategoryEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public slug: string,
    public parentId: string | null,
    public description: string | null,
    public icon: string | null,
    public image: string | null,
    public sortOrder: number,
    public isActive: boolean,
    public meta: SeoMeta,
    public children: CategoryEntity[],
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
