import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Inject, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { PRODUCT_REPOSITORY } from '../../../domain/catalog/repositories/product.repository';
import type { IProductRepository } from '../../../domain/catalog/repositories/product.repository';
import { ProductNotFoundException } from '../../../domain/catalog/exceptions/product-not-found.exception';
import { ListProductsHandler, CreateProductHandler, UpdateProductHandler, DeleteProductHandler } from '../../../application/catalog/handlers/product.handlers';
import { GetCategoryAttributeGroupsHandler } from '../../../application/catalog/handlers/attribute-group.handlers';
import { CreateProductDto, UpdateProductDto } from '../../dto/product.dto';
import { ProductListResponse, ProductItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / Products')
@ApiBearerAuth('JWT')
@Controller('admin/products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminProductsController {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: IProductRepository,
    private readonly listProducts: ListProductsHandler,
    private readonly createProduct: CreateProductHandler,
    private readonly updateProduct: UpdateProductHandler,
    private readonly deleteProduct: DeleteProductHandler,
    private readonly getCategoryGroups: GetCategoryAttributeGroupsHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список товаров' })
  @ApiResponse({ status: 200, type: ProductListResponse })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'inStock', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async list(@Query('search') search?: string, @Query('categoryId') categoryId?: string, @Query('inStock') inStock?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.listProducts.execute({
      filter: { search, categoryId, inStock: inStock === 'true' ? true : undefined, isActive: undefined },
      sort: sort || 'newest', page: Number(page) || 1, limit: Number(limit) || 20,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Создать товар' })
  @ApiResponse({ status: 201, type: ProductItemResponse })
  async create(@Body() body: CreateProductDto) { return this.createProduct.execute(body); }

  @Get(':id')
  @ApiOperation({ summary: 'Получить товар для редактирования' })
  @ApiResponse({ status: 200, type: ProductItemResponse })
  @ApiResponse({ status: 404, type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const product = await this.productRepo.findById(id);
    if (!product) throw new ProductNotFoundException(id);
    const categoryAttributeGroups = await this.getCategoryGroups.execute(product.category.id);
    return { ...product, categoryAttributeGroups };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить товар' })
  @ApiResponse({ status: 200, type: ProductItemResponse })
  async update(@Param('id') id: string, @Body() body: UpdateProductDto) { return this.updateProduct.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить товар' })
  @ApiResponse({ status: 200, type: ApiSuccessResponse })
  async remove(@Param('id') id: string) { return this.deleteProduct.execute(id); }
}
