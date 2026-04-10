import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IAttributeGroupRepository, AttributeGroupListFilter } from '../../../domain/catalog/repositories/attribute-group.repository';
import { AttributeGroupEntity, AttributeType } from '../../../domain/catalog/entities/attribute-group.entity';

@Injectable()
export class PrismaAttributeGroupRepository implements IAttributeGroupRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: {
    id: string; name: string; slug: string; type: string; values: string[];
    unit: string | null; filterable: boolean; sortOrder: number;
    createdAt: Date; updatedAt: Date;
  }): AttributeGroupEntity {
    return new AttributeGroupEntity(
      data.id, data.name, data.slug, data.type as AttributeType,
      data.values, data.unit, data.filterable, data.sortOrder,
      data.createdAt, data.updatedAt,
    );
  }

  async findMany(filter?: AttributeGroupListFilter, page = 1, limit = 20) {
    const where: Prisma.AttributeGroupWhereInput = {};
    if (filter?.search) {
      where.OR = [
        { name: { contains: filter.search, mode: 'insensitive' } },
        { slug: { contains: filter.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.attributeGroup.findMany({
        where, orderBy: { sortOrder: 'asc' },
        skip: (page - 1) * limit, take: limit,
        include: { _count: { select: { categories: true } } },
      }),
      this.prisma.attributeGroup.count({ where }),
    ]);

    return {
      items: items.map((i) => {
        const entity = this.toEntity(i);
        (entity as AttributeGroupEntity & { categoriesCount?: number }).categoriesCount = i._count.categories;
        return entity;
      }),
      total,
    };
  }

  async findById(id: string) {
    const item = await this.prisma.attributeGroup.findUnique({ where: { id } });
    return item ? this.toEntity(item) : null;
  }

  async findBySlug(slug: string) {
    const item = await this.prisma.attributeGroup.findUnique({ where: { slug } });
    return item ? this.toEntity(item) : null;
  }

  async findByCategoryId(categoryId: string) {
    const links = await this.prisma.categoryAttributeGroup.findMany({
      where: { categoryId },
      orderBy: { sortOrder: 'asc' },
      include: { attributeGroup: true },
    });
    return links.map((l) => this.toEntity(l.attributeGroup));
  }

  async create(entity: Omit<AttributeGroupEntity, 'id' | 'createdAt' | 'updatedAt'>) {
    const created = await this.prisma.attributeGroup.create({
      data: {
        name: entity.name, slug: entity.slug, type: entity.type as Prisma.EnumAttributeTypeFieldUpdateOperationsInput['set'],
        values: entity.values, unit: entity.unit, filterable: entity.filterable, sortOrder: entity.sortOrder,
      },
    });
    return this.toEntity(created);
  }

  async update(id: string, entity: Partial<AttributeGroupEntity>) {
    const data: Prisma.AttributeGroupUncheckedUpdateInput = {};
    if (entity.name !== undefined) data.name = entity.name;
    if (entity.slug !== undefined) data.slug = entity.slug;
    if (entity.type !== undefined) data.type = entity.type as Prisma.EnumAttributeTypeFieldUpdateOperationsInput['set'];
    if (entity.values !== undefined) data.values = entity.values;
    if (entity.unit !== undefined) data.unit = entity.unit;
    if (entity.filterable !== undefined) data.filterable = entity.filterable;
    if (entity.sortOrder !== undefined) data.sortOrder = entity.sortOrder;

    const updated = await this.prisma.attributeGroup.update({ where: { id }, data });
    return this.toEntity(updated);
  }

  async delete(id: string) {
    await this.prisma.attributeGroup.delete({ where: { id } });
  }

  async syncCategoryGroups(categoryId: string, groups: { attributeGroupId: string; sortOrder: number }[]) {
    await this.prisma.$transaction([
      this.prisma.categoryAttributeGroup.deleteMany({ where: { categoryId } }),
      ...groups.map((g) =>
        this.prisma.categoryAttributeGroup.create({
          data: { categoryId, attributeGroupId: g.attributeGroupId, sortOrder: g.sortOrder },
        }),
      ),
    ]);
  }

  async getFilterFacets(categoryId: string) {
    const groups = await this.prisma.categoryAttributeGroup.findMany({
      where: { categoryId },
      orderBy: { sortOrder: 'asc' },
      include: { attributeGroup: true },
    });

    const filterableGroups = groups.filter((g) => g.attributeGroup.filterable);

    const results = await Promise.all(
      filterableGroups.map(async (g) => {
        const ag = g.attributeGroup;

        const valueCounts = await this.prisma.productAttribute.groupBy({
          by: ['value'],
          where: {
            attributeGroupId: ag.id,
            product: { categoryId, isActive: true },
          },
          _count: { value: true },
        });

        const countMap = new Map(valueCounts.map((vc) => [vc.value, vc._count.value]));

        const values = ag.values.map((v) => ({
          value: v,
          count: countMap.get(v) || 0,
        }));

        // Add any values that exist in products but aren't in the predefined list
        for (const vc of valueCounts) {
          if (!ag.values.includes(vc.value)) {
            values.push({ value: vc.value, count: vc._count.value });
          }
        }

        return {
          id: ag.id,
          name: ag.name,
          slug: ag.slug,
          type: ag.type,
          unit: ag.unit,
          values,
        };
      }),
    );

    return results;
  }
}
