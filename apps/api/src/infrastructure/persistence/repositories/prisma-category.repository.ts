import { Injectable } from '@nestjs/common';
import { Category as PrismaCategory, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ICategoryRepository } from '../../../domain/catalog/repositories/category.repository';
import { CategoryEntity } from '../../../domain/catalog/entities/category.entity';

type CategoryWithChildren = PrismaCategory & {
  children?: CategoryWithChildren[];
};

@Injectable()
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: CategoryWithChildren): CategoryEntity {
    return new CategoryEntity(
      data.id, data.name, data.slug, data.parentId, data.description,
      data.icon, data.image, data.sortOrder, data.isActive,
      { title: data.metaTitle, description: data.metaDesc },
      (data.children || []).map((c) => this.toEntity(c)),
      data.createdAt, data.updatedAt,
    );
  }

  async findById(id: string) {
    const cat = await this.prisma.category.findUnique({ where: { id }, include: { children: true } });
    return cat ? this.toEntity(cat) : null;
  }

  async findBySlug(slug: string) {
    const cat = await this.prisma.category.findUnique({
      where: { slug },
      include: { children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
    });
    return cat ? this.toEntity(cat) : null;
  }

  async findTree() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true, parentId: null },
      include: {
        children: {
          where: { isActive: true }, orderBy: { sortOrder: 'asc' },
          include: { children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
    return categories.map((c) => this.toEntity(c));
  }

  async findFlat(filter?: { search?: string; parentId?: string | null }) {
    const where: Prisma.CategoryWhereInput = {};
    if (filter?.search) {
      where.name = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter?.parentId !== undefined) {
      where.parentId = filter.parentId;
    }
    const categories = await this.prisma.category.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return categories.map((c) => this.toEntity({ ...c, children: [] }));
  }

  async findChildrenIds(parentId: string): Promise<string[]> {
    const children = await this.prisma.category.findMany({ where: { parentId }, select: { id: true } });
    const ids = children.map((c) => c.id);
    for (const childId of [...ids]) {
      const subIds = await this.findChildrenIds(childId);
      ids.push(...subIds);
    }
    return ids;
  }

  async create(entity: Omit<CategoryEntity, 'id' | 'createdAt' | 'updatedAt' | 'children'>) {
    const cat = await this.prisma.category.create({
      data: {
        name: entity.name, slug: entity.slug, parentId: entity.parentId,
        description: entity.description, icon: entity.icon, image: entity.image,
        sortOrder: entity.sortOrder, isActive: entity.isActive,
        metaTitle: entity.meta?.title ?? null, metaDesc: entity.meta?.description ?? null,
      },
      include: { children: true },
    });
    return this.toEntity(cat);
  }

  async update(id: string, entity: Partial<CategoryEntity>) {
    const data: Prisma.CategoryUncheckedUpdateInput = {};
    if (entity.name !== undefined) data.name = entity.name;
    if (entity.slug !== undefined) data.slug = entity.slug;
    if (entity.parentId !== undefined) data.parentId = entity.parentId;
    if (entity.description !== undefined) data.description = entity.description;
    if (entity.icon !== undefined) data.icon = entity.icon;
    if (entity.image !== undefined) data.image = entity.image;
    if (entity.sortOrder !== undefined) data.sortOrder = entity.sortOrder;
    if (entity.isActive !== undefined) data.isActive = entity.isActive;
    if (entity.meta) {
      if (entity.meta.title !== undefined) data.metaTitle = entity.meta.title ?? null;
      if (entity.meta.description !== undefined) data.metaDesc = entity.meta.description ?? null;
    }
    const cat = await this.prisma.category.update({ where: { id }, data, include: { children: true } });
    return this.toEntity(cat);
  }

  async delete(id: string) { await this.prisma.category.delete({ where: { id } }); }

  async hasProducts(id: string) {
    return (await this.prisma.product.count({ where: { categoryId: id } })) > 0;
  }

  async reorder(items: { id: string; sortOrder: number }[]) {
    await this.prisma.$transaction(
      items.map((item) => this.prisma.category.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })),
    );
  }

  async countProducts(id: string) {
    return this.prisma.product.count({ where: { categoryId: id, isActive: true } });
  }
}
