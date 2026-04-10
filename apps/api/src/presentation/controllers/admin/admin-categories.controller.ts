import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { ListCategoriesFlatHandler, CreateCategoryHandler, UpdateCategoryHandler, DeleteCategoryHandler, ReorderCategoriesHandler } from '../../../application/catalog/handlers/category.handlers';
import { CreateCategoryDto, UpdateCategoryDto, ReorderCategoriesDto } from '../../dto/category.dto';
import { CategoryItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / Categories')
@ApiBearerAuth('JWT')
@Controller('admin/categories')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminCategoriesController {
  constructor(
    private readonly listCategories: ListCategoriesFlatHandler,
    private readonly createCategory: CreateCategoryHandler,
    private readonly updateCategory: UpdateCategoryHandler,
    private readonly deleteCategory: DeleteCategoryHandler,
    private readonly reorderCategories: ReorderCategoriesHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Плоский список категорий' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по названию' })
  async list(@Query('search') search?: string) {
    return this.listCategories.execute(search ? { search } : undefined);
  }

  @Post()
  @ApiOperation({ summary: 'Создать категорию' })
  @ApiResponse({ status: 201, type: CategoryItemResponse })
  async create(@Body() body: CreateCategoryDto) { return this.createCategory.execute(body); }

  @Patch('reorder')
  @ApiOperation({ summary: 'Изменить порядок категорий' })
  @ApiResponse({ status: 200, type: ApiSuccessResponse })
  async reorder(@Body() body: ReorderCategoriesDto) { return this.reorderCategories.execute(body.items); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить категорию' })
  @ApiResponse({ status: 200, type: CategoryItemResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateCategoryDto) { return this.updateCategory.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить категорию' })
  @ApiResponse({ status: 200, type: ApiSuccessResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async remove(@Param('id') id: string) { return this.deleteCategory.execute(id); }
}
