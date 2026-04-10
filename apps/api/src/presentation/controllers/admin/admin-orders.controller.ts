import { Controller, Get, Patch, Param, Body, Query, UseGuards, Inject } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { ListOrdersHandler, GetOrderHandler, UpdateOrderStatusHandler, EditOrderItemsHandler } from '../../../application/ordering/handlers/order.handlers';
import { UpdateOrderStatusDto, EditOrderItemsDto } from '../../dto/order.dto';
import { OrderListResponse, OrderItemResponseWrap, OrderCountsItemResponse, ApiErrorResponse } from '../../dto/api-response.dto';
import { ORDER_REPOSITORY } from '../../../domain/ordering/repositories/order.repository';
import type { IOrderRepository } from '../../../domain/ordering/repositories/order.repository';

@ApiTags('Admin / Orders')
@ApiBearerAuth('JWT')
@Controller('admin/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR', 'VIEWER')
export class AdminOrdersController {
  constructor(
    private readonly listOrders: ListOrdersHandler,
    private readonly getOrder: GetOrderHandler,
    private readonly updateStatus: UpdateOrderStatusHandler,
    private readonly editItems: EditOrderItemsHandler,
    @Inject(ORDER_REPOSITORY) private readonly orderRepo: IOrderRepository,
  ) {}

  @Get('counts')
  @ApiOperation({ summary: 'Количество заказов по статусам' })
  @ApiResponse({ status: 200, description: 'Количество заказов', type: OrderCountsItemResponse })
  async counts() {
    return this.orderRepo.countByStatus();
  }

  @Get()
  @ApiOperation({ summary: 'Список заказов' })
  @ApiResponse({ status: 200, description: 'Список заказов', type: OrderListResponse })
  @ApiQuery({ name: 'status', required: false, description: 'Фильтр по статусу' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  async list(@Query('status') status?: string, @Query('search') search?: string, @Query('dateFrom') dateFrom?: string, @Query('dateTo') dateTo?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.listOrders.execute({ status, search, dateFrom, dateTo, sort }, Number(page) || 1, Number(limit) || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить заказ' })
  @ApiResponse({ status: 200, description: 'Заказ найден', type: OrderItemResponseWrap })
  @ApiResponse({ status: 404, description: 'Заказ не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) { return this.getOrder.execute(id); }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Обновить статус заказа' })
  @ApiResponse({ status: 200, description: 'Статус обновлён', type: OrderItemResponseWrap })
  @ApiResponse({ status: 404, description: 'Заказ не найден', type: ApiErrorResponse })
  async changeStatus(@Param('id') id: string, @Body() body: UpdateOrderStatusDto) {
    return this.updateStatus.execute(id, body.status);
  }

  @Patch(':id/items')
  @ApiOperation({ summary: 'Редактировать позиции заказа' })
  @ApiResponse({ status: 200, description: 'Позиции обновлены', type: OrderItemResponseWrap })
  @ApiResponse({ status: 404, description: 'Заказ не найден', type: ApiErrorResponse })
  async changeItems(@Param('id') id: string, @Body() body: EditOrderItemsDto) {
    return this.editItems.execute(id, body.items);
  }
}
