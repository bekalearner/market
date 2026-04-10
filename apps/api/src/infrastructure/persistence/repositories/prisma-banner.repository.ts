import { Injectable } from '@nestjs/common';
import { Banner as PrismaBanner, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IBannerRepository, BannerListFilter, BannerListResult } from '../../../domain/content/repositories/banner.repository';
import { BannerEntity } from '../../../domain/content/entities/banner.entity';

@Injectable()
export class PrismaBannerRepository implements IBannerRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaBanner): BannerEntity {
    return new BannerEntity(data.id, data.title, data.subtitle, data.imageUrl, data.imageMobile, data.linkUrl, data.buttonText, data.type, data.sortOrder, data.isActive, data.startsAt, data.endsAt, data.createdAt, data.updatedAt);
  }

  async findById(id: string) {
    const b = await this.prisma.banner.findUnique({ where: { id } });
    return b ? this.toEntity(b) : null;
  }

  async findAll(activeOnly?: boolean, type?: string) {
    const where: Prisma.BannerWhereInput = {};
    if (activeOnly) where.isActive = true;
    if (type) where.type = type as Prisma.EnumBannerTypeFilter<'Banner'>;
    const banners = await this.prisma.banner.findMany({ where, orderBy: { sortOrder: 'asc' } });
    if (activeOnly) return banners.map((b) => this.toEntity(b)).filter((b) => b.isCurrentlyActive());
    return banners.map((b) => this.toEntity(b));
  }

  async create(entity: Omit<BannerEntity, 'id' | 'createdAt' | 'updatedAt'>) {
    const b = await this.prisma.banner.create({
      data: { title: entity.title, subtitle: entity.subtitle, imageUrl: entity.imageUrl, imageMobile: entity.imageMobile, linkUrl: entity.linkUrl, buttonText: entity.buttonText, type: (entity.type || 'HERO') as Prisma.EnumBannerTypeFieldUpdateOperationsInput['set'], sortOrder: entity.sortOrder || 0, isActive: entity.isActive ?? true, startsAt: entity.startsAt ? new Date(entity.startsAt) : null, endsAt: entity.endsAt ? new Date(entity.endsAt) : null },
    });
    return this.toEntity(b);
  }

  async update(id: string, entity: Partial<BannerEntity>) {
    const data: Prisma.BannerUpdateInput = {};
    const fields = ['title', 'subtitle', 'imageUrl', 'imageMobile', 'linkUrl', 'buttonText', 'type', 'sortOrder', 'isActive'];
    for (const f of fields) { if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f]; }
    if (entity.startsAt !== undefined) data.startsAt = entity.startsAt ? new Date(entity.startsAt) : null;
    if (entity.endsAt !== undefined) data.endsAt = entity.endsAt ? new Date(entity.endsAt) : null;
    const b = await this.prisma.banner.update({ where: { id }, data });
    return this.toEntity(b);
  }

  async findAllAdmin(filter: BannerListFilter, page: number, limit: number): Promise<BannerListResult> {
    const where: Prisma.BannerWhereInput = {};
    if (filter.search) {
      where.title = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.type) where.type = filter.type as Prisma.EnumBannerTypeFilter<'Banner'>;

    let orderBy: Prisma.BannerOrderByWithRelationInput = { updatedAt: 'desc' };
    if (filter.sort === 'name_asc') orderBy = { title: 'asc' };
    else if (filter.sort === 'name_desc') orderBy = { title: 'desc' };
    else if (filter.sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.banner.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.banner.count({ where }),
    ]);
    return { items: items.map((b) => this.toEntity(b)), total };
  }

  async delete(id: string) { await this.prisma.banner.delete({ where: { id } }); }

  async reorder(items: { id: string; sortOrder: number }[]) {
    await this.prisma.$transaction(items.map((item) => this.prisma.banner.update({ where: { id: item.id }, data: { sortOrder: item.sortOrder } })));
  }
}
