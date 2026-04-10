import { Injectable } from '@nestjs/common';
import { Faq as PrismaFaq, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IFaqRepository, FaqListFilter, FaqListResult } from '../../../domain/content/repositories/faq.repository';
import { FaqEntity } from '../../../domain/content/entities/faq.entity';

@Injectable()
export class PrismaFaqRepository implements IFaqRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaFaq): FaqEntity {
    return new FaqEntity(data.id, data.question, data.answer, data.sortOrder, data.isActive, data.createdAt);
  }

  async findAll() {
    const items = await this.prisma.faq.findMany({ orderBy: { sortOrder: 'asc' } });
    return items.map((i) => this.toEntity(i));
  }

  async findAllActive() {
    const items = await this.prisma.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return items.map((i) => this.toEntity(i));
  }

  async findAllAdmin(filter: FaqListFilter, page: number, limit: number): Promise<FaqListResult> {
    const where: Prisma.FaqWhereInput = {};
    if (filter.search) {
      where.question = { contains: filter.search, mode: 'insensitive' };
    }
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    let orderBy: Prisma.FaqOrderByWithRelationInput = { updatedAt: 'desc' };
    if (filter.sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.faq.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.faq.count({ where }),
    ]);
    return { items: items.map((i) => this.toEntity(i)), total };
  }

  async findById(id: string) {
    const item = await this.prisma.faq.findUnique({ where: { id } });
    return item ? this.toEntity(item) : null;
  }

  async create(entity: Omit<FaqEntity, 'id' | 'createdAt'>) {
    const item = await this.prisma.faq.create({ data: { question: entity.question, answer: entity.answer, sortOrder: entity.sortOrder, isActive: entity.isActive } });
    return this.toEntity(item);
  }

  async update(id: string, entity: Partial<FaqEntity>) {
    const data: Prisma.FaqUpdateInput = {};
    if (entity.question !== undefined) data.question = entity.question;
    if (entity.answer !== undefined) data.answer = entity.answer;
    if (entity.sortOrder !== undefined) data.sortOrder = entity.sortOrder;
    if (entity.isActive !== undefined) data.isActive = entity.isActive;
    const item = await this.prisma.faq.update({ where: { id }, data });
    return this.toEntity(item);
  }

  async delete(id: string) { await this.prisma.faq.delete({ where: { id } }); }
}
