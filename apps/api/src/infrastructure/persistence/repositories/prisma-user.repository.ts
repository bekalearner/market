import { Injectable } from '@nestjs/common';
import { User as PrismaUser, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IUserRepository, UserListFilter, UserListResult } from '../../../domain/identity/repositories/user.repository';
import { UserEntity } from '../../../domain/identity/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaUser): UserEntity {
    return new UserEntity(
      data.id,
      data.username,
      data.passwordHash,
      data.displayName,
      data.role,
      data.isActive,
      data.mustChangePass,
      data.createdAt,
      data.updatedAt,
    );
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user ? this.toEntity(user) : null;
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { username } });
    return user ? this.toEntity(user) : null;
  }

  async findMany(page: number, limit: number) {
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { items: items.map((u) => this.toEntity(u)), total };
  }

  async findAllAdmin(filter: UserListFilter, page: number, limit: number): Promise<UserListResult> {
    const where: Prisma.UserWhereInput = {};
    if (filter.search) {
      where.OR = [
        { username: { contains: filter.search, mode: 'insensitive' } },
        { displayName: { contains: filter.search, mode: 'insensitive' } },
      ];
    }
    if (filter.role) where.role = filter.role as Prisma.EnumUserRoleFilter<'User'>;
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    let orderBy: Prisma.UserOrderByWithRelationInput = { createdAt: 'desc' };
    if (filter.sort === 'name_asc') orderBy = { displayName: 'asc' };
    else if (filter.sort === 'name_desc') orderBy = { displayName: 'desc' };
    else if (filter.sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (filter.sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.user.count({ where }),
    ]);
    return { items: items.map((u) => this.toEntity(u)), total };
  }

  async create(entity: Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data: {
        username: entity.username,
        passwordHash: entity.passwordHash,
        displayName: entity.displayName,
        role: entity.role,
        isActive: entity.isActive,
        mustChangePass: entity.mustChangePass,
      },
    });
    return this.toEntity(user);
  }

  async update(id: string, entity: Partial<UserEntity>): Promise<UserEntity> {
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(entity.username !== undefined && { username: entity.username }),
        ...(entity.passwordHash !== undefined && { passwordHash: entity.passwordHash }),
        ...(entity.displayName !== undefined && { displayName: entity.displayName }),
        ...(entity.role !== undefined && { role: entity.role }),
        ...(entity.isActive !== undefined && { isActive: entity.isActive }),
        ...(entity.mustChangePass !== undefined && { mustChangePass: entity.mustChangePass }),
      },
    });
    return this.toEntity(user);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async count(): Promise<number> {
    return this.prisma.user.count();
  }
}
