import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetCategoryTreeHandler, GetCategoryBySlugHandler } from '../../../application/catalog/handlers/category.handlers';
import { CategoryTreeListResponse, CategoryItemResponse } from '../../dto/api-response.dto';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly getTree: GetCategoryTreeHandler,
    private readonly getBySlug: GetCategoryBySlugHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Дерево категорий' })
  @ApiResponse({ status: 200, description: 'Дерево категорий', type: CategoryTreeListResponse })
  async tree() { return this.getTree.execute(); }

  @Get(':slug')
  @ApiOperation({ summary: 'Получить категорию по slug' })
  @ApiResponse({ status: 200, description: 'Категория найдена', type: CategoryItemResponse })
  async bySlug(@Param('slug') slug: string) { return this.getBySlug.execute(slug); }
}
