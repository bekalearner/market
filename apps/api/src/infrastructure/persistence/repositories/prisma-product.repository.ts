import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IProductRepository, ProductListOptions, ProductListResult } from '../../../domain/catalog/repositories/product.repository';
import { ProductEntity, ProductImageEntity, ProductAttributeEntity, ProductVariantEntity, type ProductLabel } from '../../../domain/catalog/entities/product.entity';

const MAX_PAGE_LIMIT = 100;

function clampLimit(limit: number): number {
  return Math.min(Math.max(limit, 1), MAX_PAGE_LIMIT);
}

@Injectable()
export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  private readonly includeDetail = {
    images: { orderBy: { sortOrder: 'asc' as const } },
    attributes: { orderBy: { sortOrder: 'asc' as const } },
    variants: { orderBy: { sortOrder: 'asc' as const } },
    relatedTo: { select: { id: true } },
    category: { select: { id: true, name: true, slug: true } },
  };

  private readonly includeList = {
    images: { where: { isPrimary: true }, take: 1 },
    category: { select: { id: true, name: true } },
  };

  private toEntity(data: Record<string, unknown>): ProductEntity {
    const d = data as Record<string, unknown> & {
      images?: { id: string; url: string; alt: string | null; sortOrder: number; isPrimary: boolean }[];
      attributes?: { id: string; attributeGroupId: string | null; name: string; value: string; sortOrder: number }[];
      variants?: { id: string; name: string; price: unknown; oldPrice: unknown; inStock: boolean; isDefault: boolean; sortOrder: number }[];
      relatedTo?: { id: string }[];
      category?: { id: string; name: string; slug?: string } | null;
    };

    return new ProductEntity(
      d.id as string,
      d.name as string,
      d.slug as string,
      d.category ?? { id: d.categoryId as string, name: '' },
      d.description as string | null,
      Number(d.price),
      d.oldPrice ? Number(d.oldPrice) : null,
      d.inStock as boolean,
      ((d.labels as string[]) || []) as ProductLabel[],
      d.sortOrder as number,
      d.isActive as boolean,
      { title: d.metaTitle as string | null, description: d.metaDesc as string | null },
      (d.images || []).map((i) => new ProductImageEntity(i.id, i.url, i.alt, i.sortOrder, i.isPrimary)),
      (d.attributes || []).map((a) => new ProductAttributeEntity(a.id, a.attributeGroupId ?? null, a.name, a.value, a.sortOrder)),
      (d.variants || []).map((v) => new ProductVariantEntity(v.id, v.name, Number(v.price), v.oldPrice ? Number(v.oldPrice) : null, v.inStock, v.isDefault, v.sortOrder)),
      (d.relatedTo || []).map((r) => r.id),
      d.createdAt as Date,
      d.updatedAt as Date,
    );
  }

  async findById(id: string) {
    const p = await this.prisma.product.findUnique({ where: { id }, include: this.includeDetail });
    return p ? this.toEntity(p as unknown as Record<string, unknown>) : null;
  }

  async findBySlug(slug: string) {
    const p = await this.prisma.product.findUnique({ where: { slug }, include: this.includeDetail });
    return p ? this.toEntity(p as unknown as Record<string, unknown>) : null;
  }

  async findMany(options: ProductListOptions): Promise<ProductListResult> {
    const { filter, sort, page = 1 } = options;
    const limit = clampLimit(options.limit || 20);
    const where = this.buildWhere(filter);
    const orderBy = this.buildOrderBy(sort);

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where, orderBy, skip: (page - 1) * limit, take: limit,
        include: this.includeList,
      }),
      this.prisma.product.count({ where }),
    ]);

    return { items: items.map((p) => this.toEntity(p as unknown as Record<string, unknown>)), total };
  }

  async findByIds(ids: string[]) {
    if (!ids.length) return [];
    const products = await this.prisma.product.findMany({ where: { id: { in: ids } }, include: this.includeDetail });
    return products.map((p) => this.toEntity(p as unknown as Record<string, unknown>));
  }

  async findHomepage() {
    const [hits, recommended, newest] = await Promise.all([
      this.prisma.product.findMany({
        where: { isActive: true, labels: { has: 'HIT' } }, take: 10,
        include: this.includeList, orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.product.findMany({
        where: { isActive: true, oldPrice: { not: null } }, take: 10,
        include: this.includeList, orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.findMany({
        where: { isActive: true }, take: 5,
        include: this.includeList, orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      hits: hits.map((p) => this.toEntity(p as unknown as Record<string, unknown>)),
      recommended: recommended.map((p) => this.toEntity(p as unknown as Record<string, unknown>)),
      newest: newest.map((p) => this.toEntity(p as unknown as Record<string, unknown>)),
    };
  }

  async create(entity: Omit<ProductEntity, 'id' | 'createdAt' | 'updatedAt' | 'categoryId'>) {
    const product = await this.prisma.product.create({
      data: {
        name: entity.name, slug: entity.slug,
        categoryId: entity.category.id,
        description: entity.description,
        price: entity.price, oldPrice: entity.oldPrice,
        inStock: entity.inStock, labels: entity.labels, sortOrder: entity.sortOrder,
        isActive: entity.isActive, metaTitle: entity.meta?.title ?? null, metaDesc: entity.meta?.description ?? null,
        images: { create: entity.images?.map((i) => ({ url: i.url, alt: i.alt, sortOrder: i.sortOrder, isPrimary: i.isPrimary })) || [] },
        attributes: { create: entity.attributes?.map((a) => ({ attributeGroupId: a.attributeGroupId, name: a.name, value: a.value, sortOrder: a.sortOrder })) || [] },
        variants: { create: entity.variants?.map((v) => ({ name: v.name, price: v.price, oldPrice: v.oldPrice, inStock: v.inStock, isDefault: v.isDefault, sortOrder: v.sortOrder })) || [] },
        relatedTo: entity.relatedProductIds?.length ? { connect: entity.relatedProductIds.map((id) => ({ id })) } : undefined,
      },
      include: this.includeDetail,
    });
    return this.toEntity(product as unknown as Record<string, unknown>);
  }

  async update(id: string, entity: Partial<ProductEntity>) {
    const data: Prisma.ProductUncheckedUpdateInput = {};
    const simpleFields = ['name', 'slug', 'description', 'price', 'oldPrice', 'inStock', 'labels', 'sortOrder', 'isActive'] as const;
    for (const f of simpleFields) {
      if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f];
    }
    if (entity.category?.id) data.categoryId = entity.category.id;
    if (entity.meta) {
      if (entity.meta.title !== undefined) data.metaTitle = entity.meta.title ?? null;
      if (entity.meta.description !== undefined) data.metaDesc = entity.meta.description ?? null;
    }

    if (entity.images) {
      await this.prisma.productImage.deleteMany({ where: { productId: id } });
      data.images = { create: entity.images.map((i) => ({ url: i.url, alt: i.alt, sortOrder: i.sortOrder, isPrimary: i.isPrimary })) };
    }
    if (entity.attributes) {
      await this.prisma.productAttribute.deleteMany({ where: { productId: id } });
      data.attributes = { create: entity.attributes.map((a) => ({ attributeGroupId: a.attributeGroupId, name: a.name, value: a.value, sortOrder: a.sortOrder })) };
    }
    if (entity.variants) {
      await this.prisma.productVariant.deleteMany({ where: { productId: id } });
      data.variants = { create: entity.variants.map((v) => ({ name: v.name, price: v.price, oldPrice: v.oldPrice, inStock: v.inStock, isDefault: v.isDefault, sortOrder: v.sortOrder })) };
    }
    if (entity.relatedProductIds) {
      data.relatedTo = { set: entity.relatedProductIds.map((rid) => ({ id: rid })) };
    }

    const product = await this.prisma.product.update({ where: { id }, data, include: this.includeDetail });
    return this.toEntity(product as unknown as Record<string, unknown>);
  }

  async delete(id: string) { await this.prisma.product.delete({ where: { id } }); }

  async hasOrders(id: string) {
    const count = await this.prisma.orderItem.count({ where: { productId: id } });
    return count > 0;
  }

  async search(query: string, page: number, limit: number) {
    return this.findMany({ filter: { search: query }, page, limit: clampLimit(limit) });
  }

  private buildWhere(filter?: ProductListOptions['filter']): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = {};
    if (!filter) { where.isActive = true; return where; }

    if (filter.isActive !== undefined) where.isActive = filter.isActive;
    else where.isActive = true;

    if (filter.categoryIds?.length) where.categoryId = { in: filter.categoryIds };
    else if (filter.categoryId) where.categoryId = filter.categoryId;

    if (filter.priceFrom !== undefined || filter.priceTo !== undefined) {
      where.price = {};
      if (filter.priceFrom !== undefined) where.price.gte = filter.priceFrom;
      if (filter.priceTo !== undefined) where.price.lte = filter.priceTo;
    }
    if (filter.inStock) where.inStock = true;
    if (filter.onSale) where.oldPrice = { not: null };
    if (filter.labels?.length) where.labels = { hasSome: filter.labels as Prisma.EnumProductLabelNullableListFilter['hasSome'] };
    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { description: { contains: filter.search, mode: 'insensitive' } },
      ];
    }
    if (filter.attributes && Object.keys(filter.attributes).length) {
      where.AND = Object.entries(filter.attributes).map(([attrId, values]) => ({
        attributes: { some: { attributeGroupId: attrId, value: { in: values } } },
      }));
    }
    return where;
  }

  private buildOrderBy(sort?: string): Prisma.ProductOrderByWithRelationInput | Prisma.ProductOrderByWithRelationInput[] {
    switch (sort) {
      case 'price_asc': return { price: 'asc' };
      case 'price_desc': return { price: 'desc' };
      case 'newest': return { createdAt: 'desc' };
      case 'oldest': return { createdAt: 'asc' };
      case 'name_asc': return { name: 'asc' };
      case 'name_desc': return { name: 'desc' };
      case 'popular': return [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
      default: return { updatedAt: 'desc' };
    }
  }
}
