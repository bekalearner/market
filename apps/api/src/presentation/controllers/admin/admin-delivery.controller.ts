import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { CreateDeliveryMethodHandler, UpdateDeliveryMethodHandler, DeleteDeliveryMethodHandler } from '../../../application/content/handlers/content.handlers';
import { CreateDeliveryMethodDto, UpdateDeliveryMethodDto } from '../../dto/delivery-method.dto';
import { DeliveryListResponse, DeliveryItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';
import { DELIVERY_METHOD_REPOSITORY } from '../../../domain/content/repositories/delivery-method.repository';
import type { IDeliveryMethodRepository } from '../../../domain/content/repositories/delivery-method.repository';

@ApiTags('Admin / Delivery')
@ApiBearerAuth('JWT')
@Controller('admin/delivery-methods')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminDeliveryController {
  constructor(
    private readonly createMethod: CreateDeliveryMethodHandler,
    private readonly updateMethod: UpdateDeliveryMethodHandler,
    private readonly deleteMethod: DeleteDeliveryMethodHandler,
    @Inject(DELIVERY_METHOD_REPOSITORY) private readonly repo: IDeliveryMethodRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список методов доставки' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по названию' })
  @ApiQuery({ name: 'sort', required: false, description: 'Сортировка' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Фильтр по статусу активности' })
  @ApiResponse({ status: 200, description: 'Список методов доставки', type: DeliveryListResponse })
  async list(@Query('search') search?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string, @Query('isActive') isActive?: string) {
    const result = await this.repo.findAllAdmin({ search, sort, isActive: isActive === undefined ? undefined : isActive === 'true' }, Number(page) || 1, Number(limit) || 20);
    return { ...result, page: Number(page) || 1, limit: Number(limit) || 20 };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить метод доставки по ID' })
  @ApiResponse({ status: 200, description: 'Метод доставки найден', type: DeliveryItemResponse })
  @ApiResponse({ status: 404, description: 'Метод доставки не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Метод доставки не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать метод доставки' })
  @ApiResponse({ status: 201, description: 'Метод доставки создан', type: DeliveryItemResponse })
  async create(@Body() body: CreateDeliveryMethodDto) { return this.createMethod.execute(body); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить метод доставки' })
  @ApiResponse({ status: 200, description: 'Метод доставки обновлён', type: DeliveryItemResponse })
  @ApiResponse({ status: 404, description: 'Метод доставки не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateDeliveryMethodDto) { return this.updateMethod.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить метод доставки' })
  @ApiResponse({ status: 200, description: 'Метод доставки удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Метод доставки не найден', type: ApiErrorResponse })
  async remove(@Param('id') id: string) { return this.deleteMethod.execute(id); }
}
