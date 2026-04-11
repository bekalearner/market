import { Injectable } from '@nestjs/common';
import { DeliveryMethod as PrismaDeliveryMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IDeliveryMethodRepository, DeliveryMethodListFilter, DeliveryMethodListResult } from '../../../domain/content/repositories/delivery-method.repository';
import { DeliveryMethodEntity } from '../../../domain/content/entities/delivery-method.entity';

@Injectable()
export class PrismaDeliveryMethodRepository implements IDeliveryMethodRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaDeliveryMethod): DeliveryMethodEntity {
    return new DeliveryMethodEntity(data.id, data.name, data.description, Number(data.price), data.freeFrom ? Number(data.freeFrom) : null, data.requiresAddress, data.sortOrder, data.isActive);
  }

  async findById(id: string) {
    const d = await this.prisma.deliveryMethod.findUnique({ where: { id } });
    return d ? this.toEntity(d) : null;
  }

  async findAll(activeOnly?: boolean) {
    const where = activeOnly ? { isActive: true } : {};
    const methods = await this.prisma.deliveryMethod.findMany({ where, orderBy: { sortOrder: 'asc' } });
    return methods.map((d) => this.toEntity(d));
  }

  async findAllAdmin(filter: DeliveryMethodListFilter, page: number, limit: number): Promise<DeliveryMethodListResult> {
    const where: Prisma.DeliveryMethodWhereInput = {};
    if (filter.search) {
      where.name = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    let orderBy: Prisma.DeliveryMethodOrderByWithRelationInput = { updatedAt: 'desc' };
    if (filter.sort === 'name_asc') orderBy = { name: 'asc' };
    else if (filter.sort === 'name_desc') orderBy = { name: 'desc' };
    else if (filter.sort === 'newest') orderBy = { id: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { id: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.deliveryMethod.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.deliveryMethod.count({ where }),
    ]);
    return { items: items.map((d) => this.toEntity(d)), total };
  }

  async create(entity: Omit<DeliveryMethodEntity, 'id'>) {
    const d = await this.prisma.deliveryMethod.create({ data: { name: entity.name, description: entity.description, price: entity.price, freeFrom: entity.freeFrom, requiresAddress: entity.requiresAddress ?? false, sortOrder: entity.sortOrder || 0, isActive: entity.isActive ?? true } });
    return this.toEntity(d);
  }

  async update(id: string, entity: Partial<DeliveryMethodEntity>) {
    const data: Prisma.DeliveryMethodUpdateInput = {};
    const fields = ['name', 'description', 'price', 'freeFrom', 'requiresAddress', 'sortOrder', 'isActive'];
    for (const f of fields) { if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f]; }
    const d = await this.prisma.deliveryMethod.update({ where: { id }, data });
    return this.toEntity(d);
  }

  async delete(id: string) { await this.prisma.deliveryMethod.delete({ where: { id } }); }
}
