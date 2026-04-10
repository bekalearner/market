import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { CATEGORY_REPOSITORY } from '../../../domain/catalog/repositories/category.repository';
import type { ICategoryRepository, CategoryListFilter } from '../../../domain/catalog/repositories/category.repository';
import { CategoryEntity } from '../../../domain/catalog/entities/category.entity';
import { CategoryNotFoundException } from '../../../domain/catalog/exceptions/category-not-found.exception';
import { RedisService } from '../../../infrastructure/cache/redis.service';
import { slugify } from '@market/shared-utils';
import { CreateCategoryDto, UpdateCategoryDto } from '../../../presentation/dto/category.dto';
import { CACHE_TTL, CACHE_PATTERNS } from '../../../shared/utils';

@Injectable()
export class ListCategoriesFlatHandler {
  constructor(@Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository) {}

  async execute(filter?: CategoryListFilter) {
    return this.repo.findFlat(filter);
  }
}

@Injectable()
export class GetCategoryTreeHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository,
    private readonly redis: RedisService,
  ) {}

  async execute() {
    const cached = await this.redis.get('categories:tree');
    if (cached) return cached;
    const tree = await this.repo.findTree();
    await this.redis.set('categories:tree', tree, CACHE_TTL.categories);
    return tree;
  }
}

@Injectable()
export class GetCategoryBySlugHandler {
  constructor(@Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository) {}

  async execute(slug: string) {
    const category = await this.repo.findBySlug(slug);
    if (!category) throw new CategoryNotFoundException(slug);
    const productsCount = await this.repo.countProducts(category.id);
    return { ...category, productsCount };
  }
}

@Injectable()
export class CreateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(data: CreateCategoryDto) {
    if (!data.slug) data.slug = slugify(data.name);
    const category = await this.repo.create(data as Omit<CategoryEntity, 'id' | 'createdAt' | 'updatedAt' | 'children'>);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.categories);
    return category;
  }
}

@Injectable()
export class UpdateCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string, data: UpdateCategoryDto) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new CategoryNotFoundException(id);
    const updated = await this.repo.update(id, data as Partial<CategoryEntity>);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.categories);
    return updated;
  }
}

@Injectable()
export class DeleteCategoryHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new CategoryNotFoundException(id);
    const hasProducts = await this.repo.hasProducts(id);
    if (hasProducts) throw new BadRequestException('Нельзя удалить категорию с товарами');
    await this.repo.delete(id);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.categories);
    return { success: true };
  }
}

@Injectable()
export class ReorderCategoriesHandler {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repo: ICategoryRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(items: { id: string; sortOrder: number }[]) {
    await this.repo.reorder(items);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.categories);
    return { success: true };
  }
}
