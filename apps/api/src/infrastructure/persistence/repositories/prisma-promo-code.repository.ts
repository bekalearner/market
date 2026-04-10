import { Injectable } from '@nestjs/common';
import { PromoCode as PrismaPromoCode, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IPromoCodeRepository, PromoCodeListFilter, PromoCodeListResult } from '../../../domain/promotion/repositories/promo-code.repository';
import { PromoCodeEntity } from '../../../domain/promotion/entities/promo-code.entity';

@Injectable()
export class PrismaPromoCodeRepository implements IPromoCodeRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaPromoCode): PromoCodeEntity {
    return new PromoCodeEntity(
      data.id, data.code, data.discountType, Number(data.discountValue),
      data.minOrderAmount ? Number(data.minOrderAmount) : null,
      data.maxDiscount ? Number(data.maxDiscount) : null,
      data.usageLimit, data.usageCount,
      data.categoryId, data.productId,
      data.startsAt, data.expiresAt, data.isActive, data.createdAt,
    );
  }

  async findById(id: string) {
    const p = await this.prisma.promoCode.findUnique({ where: { id } });
    return p ? this.toEntity(p) : null;
  }

  async findByCode(code: string) {
    const p = await this.prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });
    return p ? this.toEntity(p) : null;
  }

  async findMany(page: number, limit: number) {
    const [items, total] = await Promise.all([
      this.prisma.promoCode.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.promoCode.count(),
    ]);
    return { items: items.map((p) => this.toEntity(p)), total };
  }

  async findAllAdmin(filter: PromoCodeListFilter, page: number, limit: number): Promise<PromoCodeListResult> {
    const where: Prisma.PromoCodeWhereInput = {};
    if (filter.search) {
      where.code = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    let orderBy: Prisma.PromoCodeOrderByWithRelationInput = { createdAt: 'desc' };
    if (filter.sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.promoCode.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.promoCode.count({ where }),
    ]);
    return { items: items.map((p) => this.toEntity(p)), total };
  }

  async create(entity: Omit<PromoCodeEntity, 'id' | 'createdAt'>) {
    const p = await this.prisma.promoCode.create({
      data: {
        code: entity.code.toUpperCase(), discountType: entity.discountType,
        discountValue: entity.discountValue, minOrderAmount: entity.minOrderAmount,
        maxDiscount: entity.maxDiscount, usageLimit: entity.usageLimit,
        usageCount: entity.usageCount || 0, categoryId: entity.categoryId,
        productId: entity.productId, startsAt: new Date(entity.startsAt),
        expiresAt: new Date(entity.expiresAt), isActive: entity.isActive ?? true,
      },
    });
    return this.toEntity(p);
  }

  async update(id: string, entity: Partial<PromoCodeEntity>) {
    const data: Prisma.PromoCodeUpdateInput = {};
    const fields = ['code', 'discountType', 'discountValue', 'minOrderAmount', 'maxDiscount', 'usageLimit', 'categoryId', 'productId', 'isActive'];
    for (const f of fields) { if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f]; }
    if (entity.startsAt) data.startsAt = new Date(entity.startsAt);
    if (entity.expiresAt) data.expiresAt = new Date(entity.expiresAt);
    const p = await this.prisma.promoCode.update({ where: { id }, data });
    return this.toEntity(p);
  }

  async delete(id: string) { await this.prisma.promoCode.delete({ where: { id } }); }

  async incrementUsage(id: string) {
    await this.prisma.promoCode.update({ where: { id }, data: { usageCount: { increment: 1 } } });
  }
}
