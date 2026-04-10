import { Injectable } from '@nestjs/common';
import { PaymentMethod as PrismaPaymentMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IPaymentMethodRepository, PaymentMethodListFilter, PaymentMethodListResult } from '../../../domain/content/repositories/payment-method.repository';
import { PaymentMethodEntity } from '../../../domain/content/entities/payment-method.entity';

@Injectable()
export class PrismaPaymentMethodRepository implements IPaymentMethodRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaPaymentMethod): PaymentMethodEntity {
    return new PaymentMethodEntity(data.id, data.name, data.description, data.icon, data.sortOrder, data.isActive);
  }

  async findById(id: string) {
    const p = await this.prisma.paymentMethod.findUnique({ where: { id } });
    return p ? this.toEntity(p) : null;
  }

  async findAll(activeOnly?: boolean) {
    const where = activeOnly ? { isActive: true } : {};
    const methods = await this.prisma.paymentMethod.findMany({ where, orderBy: { sortOrder: 'asc' } });
    return methods.map((p) => this.toEntity(p));
  }

  async findAllAdmin(filter: PaymentMethodListFilter, page: number, limit: number): Promise<PaymentMethodListResult> {
    const where: Prisma.PaymentMethodWhereInput = {};
    if (filter.search) {
      where.name = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    let orderBy: Prisma.PaymentMethodOrderByWithRelationInput = { updatedAt: 'desc' };
    if (filter.sort === 'name_asc') orderBy = { name: 'asc' };
    else if (filter.sort === 'name_desc') orderBy = { name: 'desc' };
    else if (filter.sort === 'newest') orderBy = { id: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { id: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.paymentMethod.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.paymentMethod.count({ where }),
    ]);
    return { items: items.map((p) => this.toEntity(p)), total };
  }

  async create(entity: Omit<PaymentMethodEntity, 'id'>) {
    const p = await this.prisma.paymentMethod.create({ data: { name: entity.name, description: entity.description, icon: entity.icon, sortOrder: entity.sortOrder || 0, isActive: entity.isActive ?? true } });
    return this.toEntity(p);
  }

  async update(id: string, entity: Partial<PaymentMethodEntity>) {
    const data: Prisma.PaymentMethodUpdateInput = {};
    const fields = ['name', 'description', 'icon', 'sortOrder', 'isActive'];
    for (const f of fields) { if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f]; }
    const p = await this.prisma.paymentMethod.update({ where: { id }, data });
    return this.toEntity(p);
  }

  async delete(id: string) { await this.prisma.paymentMethod.delete({ where: { id } }); }
}
