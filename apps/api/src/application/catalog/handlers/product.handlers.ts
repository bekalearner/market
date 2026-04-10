import { Injectable, Inject } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from '../../../domain/catalog/repositories/product.repository';
import type { IProductRepository, ProductListOptions } from '../../../domain/catalog/repositories/product.repository';
import { CATEGORY_REPOSITORY } from '../../../domain/catalog/repositories/category.repository';
import type { ICategoryRepository } from '../../../domain/catalog/repositories/category.repository';
import { ProductEntity } from '../../../domain/catalog/entities/product.entity';
import { ProductNotFoundException } from '../../../domain/catalog/exceptions/product-not-found.exception';
import { RedisService } from '../../../infrastructure/cache/redis.service';
import { slugify } from '@market/shared-utils';
import { CACHE_PATTERNS } from '../../../shared/utils';
import { CreateProductDto, UpdateProductDto } from '../../../presentation/dto/product.dto';

@Injectable()
export class ListProductsHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    @Inject(CATEGORY_REPOSITORY) private readonly catRepo: ICategoryRepository,
  ) {}

  async execute(options: ProductListOptions) {
    if (options.filter?.categoryId) {
      const childIds = await this.catRepo.findChildrenIds(options.filter.categoryId);
      options.filter.categoryIds = [options.filter.categoryId, ...childIds];
      delete options.filter.categoryId;
    }
    const result = await this.repo.findMany(options);
    return { ...result, page: options.page || 1, limit: options.limit || 20 };
  }
}

@Injectable()
export class GetProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(slugOrId: string) {
    const cacheKey = `product:${slugOrId}`;
    const cached = await this.redis.get<ProductEntity & { relatedProducts: ProductEntity[] }>(cacheKey);
    if (cached) return cached;

    let product = await this.repo.findBySlug(slugOrId);
    if (!product) product = await this.repo.findById(slugOrId);
    if (!product) throw new ProductNotFoundException(slugOrId);

    let relatedProducts: ProductEntity[] = [];
    if (product.relatedProductIds.length > 0) {
      relatedProducts = await this.repo.findByIds(product.relatedProductIds);
    }

    const result = { ...product, relatedProducts };
    await this.redis.set(cacheKey, result, 120);
    return result;
  }
}

@Injectable()
export class GetHomepageProductsHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    private readonly redis: RedisService,
  ) {}

  async execute() {
    const cached = await this.redis.get('products:homepage');
    if (cached) return cached;
    const result = await this.repo.findHomepage();
    await this.redis.set('products:homepage', result, 180);
    return result;
  }
}

@Injectable()
export class SearchProductsHandler {
  constructor(@Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository) {}

  async execute(query: string, page: number = 1, limit: number = 20) {
    const result = await this.repo.search(query, page, limit);
    return { ...result, page, limit };
  }
}

@Injectable()
export class CreateProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(data: CreateProductDto) {
    const slug = data.slug || slugify(data.name);
    const entity = {
      ...data,
      slug,
      category: { id: data.categoryId, name: '' },
    } as unknown as Omit<ProductEntity, 'id' | 'createdAt' | 'updatedAt' | 'categoryId'>;
    const product = await this.repo.create(entity);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.products);
    return product;
  }
}

@Injectable()
export class UpdateProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string, data: UpdateProductDto) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new ProductNotFoundException(id);

    const partial: Partial<ProductEntity> = { ...data } as Partial<ProductEntity>;
    if (data.categoryId) {
      partial.category = { id: data.categoryId, name: '' };
    }
    delete (partial as Record<string, unknown>).categoryId;

    const updated = await this.repo.update(id, partial);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.products);
    await this.redis.del(`product:${existing.slug}`);
    await this.redis.del(`product:${id}`);
    return updated;
  }
}

@Injectable()
export class DeleteProductHandler {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: IProductRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new ProductNotFoundException(id);
    const hasOrders = await this.repo.hasOrders(id);
    if (hasOrders) {
      await this.repo.update(id, { isActive: false } as Partial<ProductEntity>);
    } else {
      await this.repo.delete(id);
    }
    await this.redis.invalidateByPattern(CACHE_PATTERNS.products);
    return { success: true };
  }
}
