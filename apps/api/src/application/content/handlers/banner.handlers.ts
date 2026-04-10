import { Injectable, Inject } from '@nestjs/common';
import { BANNER_REPOSITORY } from '../../../domain/content/repositories/banner.repository';
import type { IBannerRepository } from '../../../domain/content/repositories/banner.repository';
import { BannerEntity } from '../../../domain/content/entities/banner.entity';
import { CreateBannerDto, UpdateBannerDto } from '../../../presentation/dto/banner.dto';

@Injectable()
export class ListBannersHandler {
  constructor(@Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository) {}
  async execute(activeOnly?: boolean, type?: string) { return this.repo.findAll(activeOnly, type); }
}

@Injectable()
export class CreateBannerHandler {
  constructor(@Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository) {}
  async execute(data: CreateBannerDto) { return this.repo.create(data as unknown as Omit<BannerEntity, 'id' | 'createdAt' | 'updatedAt'>); }
}

@Injectable()
export class UpdateBannerHandler {
  constructor(@Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository) {}
  async execute(id: string, data: UpdateBannerDto) { return this.repo.update(id, data as Partial<BannerEntity>); }
}

@Injectable()
export class DeleteBannerHandler {
  constructor(@Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository) {}
  async execute(id: string) { await this.repo.delete(id); return { success: true }; }
}

@Injectable()
export class ReorderBannersHandler {
  constructor(@Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository) {}
  async execute(items: { id: string; sortOrder: number }[]) { await this.repo.reorder(items); return { success: true }; }
}
