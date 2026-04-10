import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { CreatePaymentMethodHandler, UpdatePaymentMethodHandler, DeletePaymentMethodHandler } from '../../../application/content/handlers/content.handlers';
import { CreatePaymentMethodDto, UpdatePaymentMethodDto } from '../../dto/payment-method.dto';
import { PaymentListResponse, PaymentItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';
import { PAYMENT_METHOD_REPOSITORY } from '../../../domain/content/repositories/payment-method.repository';
import type { IPaymentMethodRepository } from '../../../domain/content/repositories/payment-method.repository';

@ApiTags('Admin / Payment')
@ApiBearerAuth('JWT')
@Controller('admin/payment-methods')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminPaymentController {
  constructor(
    private readonly createMethod: CreatePaymentMethodHandler,
    private readonly updateMethod: UpdatePaymentMethodHandler,
    private readonly deleteMethod: DeletePaymentMethodHandler,
    @Inject(PAYMENT_METHOD_REPOSITORY) private readonly repo: IPaymentMethodRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список методов оплаты' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по названию' })
  @ApiQuery({ name: 'sort', required: false, description: 'Сортировка' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Фильтр по статусу активности' })
  @ApiResponse({ status: 200, description: 'Список методов оплаты', type: PaymentListResponse })
  async list(@Query('search') search?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string, @Query('isActive') isActive?: string) {
    const result = await this.repo.findAllAdmin({ search, sort, isActive: isActive === undefined ? undefined : isActive === 'true' }, Number(page) || 1, Number(limit) || 20);
    return { ...result, page: Number(page) || 1, limit: Number(limit) || 20 };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить метод оплаты по ID' })
  @ApiResponse({ status: 200, description: 'Метод оплаты найден', type: PaymentItemResponse })
  @ApiResponse({ status: 404, description: 'Метод оплаты не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Метод оплаты не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать метод оплаты' })
  @ApiResponse({ status: 201, description: 'Метод оплаты создан', type: PaymentItemResponse })
  async create(@Body() body: CreatePaymentMethodDto) { return this.createMethod.execute(body); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить метод оплаты' })
  @ApiResponse({ status: 200, description: 'Метод оплаты обновлён', type: PaymentItemResponse })
  @ApiResponse({ status: 404, description: 'Метод оплаты не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdatePaymentMethodDto) { return this.updateMethod.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить метод оплаты' })
  @ApiResponse({ status: 200, description: 'Метод оплаты удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Метод оплаты не найден', type: ApiErrorResponse })
  async remove(@Param('id') id: string) { return this.deleteMethod.execute(id); }
}
