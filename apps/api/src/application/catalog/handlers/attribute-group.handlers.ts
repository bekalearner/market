import { Injectable, Inject } from '@nestjs/common';
import { AttributeGroupNotFoundException } from '../../../domain/catalog/exceptions/attribute-group-not-found.exception';
import { ATTRIBUTE_GROUP_REPOSITORY } from '../../../domain/catalog/repositories/attribute-group.repository';
import type { IAttributeGroupRepository, AttributeGroupListFilter } from '../../../domain/catalog/repositories/attribute-group.repository';
import { AttributeGroupEntity } from '../../../domain/catalog/entities/attribute-group.entity';
import { RedisService } from '../../../infrastructure/cache/redis.service';
import { slugify } from '@market/shared-utils';
import { CACHE_PATTERNS } from '../../../shared/utils';
import { CreateAttributeGroupDto, UpdateAttributeGroupDto } from '../../../presentation/dto/attribute-group.dto';

@Injectable()
export class ListAttributeGroupsHandler {
  constructor(@Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository) {}

  async execute(filter?: AttributeGroupListFilter, page = 1, limit = 20) {
    const result = await this.repo.findMany(filter, page, Math.min(limit, 100));
    return { ...result, page, limit };
  }
}

@Injectable()
export class GetAttributeGroupHandler {
  constructor(@Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository) {}

  async execute(id: string) {
    const group = await this.repo.findById(id);
    if (!group) throw new AttributeGroupNotFoundException(id);
    return group;
  }
}

@Injectable()
export class CreateAttributeGroupHandler {
  constructor(
    @Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(data: CreateAttributeGroupDto) {
    const slug = data.slug || slugify(data.name);
    const entity = {
      name: data.name,
      slug,
      type: data.type || 'SELECT',
      values: data.values || [],
      unit: data.unit || null,
      filterable: data.filterable ?? true,
      sortOrder: data.sortOrder ?? 0,
    } as Omit<AttributeGroupEntity, 'id' | 'createdAt' | 'updatedAt'>;

    const created = await this.repo.create(entity);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.attributeGroups);
    return created;
  }
}

@Injectable()
export class UpdateAttributeGroupHandler {
  constructor(
    @Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string, data: UpdateAttributeGroupDto) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new AttributeGroupNotFoundException(id);
    const updated = await this.repo.update(id, data as Partial<AttributeGroupEntity>);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.attributeGroups);
    return updated;
  }
}

@Injectable()
export class DeleteAttributeGroupHandler {
  constructor(
    @Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new AttributeGroupNotFoundException(id);
    await this.repo.delete(id);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.attributeGroups);
    return { success: true };
  }
}

@Injectable()
export class GetFilterFacetsHandler {
  constructor(@Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository) {}

  async execute(categoryId: string) {
    return this.repo.getFilterFacets(categoryId);
  }
}

@Injectable()
export class GetCategoryAttributeGroupsHandler {
  constructor(@Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository) {}

  async execute(categoryId: string) {
    return this.repo.findByCategoryId(categoryId);
  }
}

@Injectable()
export class SyncCategoryAttributeGroupsHandler {
  constructor(
    @Inject(ATTRIBUTE_GROUP_REPOSITORY) private readonly repo: IAttributeGroupRepository,
    private readonly redis: RedisService,
  ) {}

  async execute(categoryId: string, groups: { attributeGroupId: string; sortOrder: number }[]) {
    await this.repo.syncCategoryGroups(categoryId, groups);
    await this.redis.invalidateByPattern(CACHE_PATTERNS.attributeGroups);
    return this.repo.findByCategoryId(categoryId);
  }
}
