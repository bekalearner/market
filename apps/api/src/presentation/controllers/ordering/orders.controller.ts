import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CreateOrderHandler, GetOrderHandler } from '../../../application/ordering/handlers/order.handlers';
import { CreateOrderDto } from '../../dto/order.dto';
import { OrderItemResponseWrap, OrderStatusItemResponse } from '../../dto/api-response.dto';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly createOrder: CreateOrderHandler,
    private readonly getOrder: GetOrderHandler,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Создать заказ' })
  @ApiResponse({ status: 201, description: 'Заказ создан', type: OrderItemResponseWrap })
  async create(@Body() body: CreateOrderDto) { return this.createOrder.execute(body); }

  @Get(':orderNumber/status')
  @ApiOperation({ summary: 'Проверить статус заказа' })
  @ApiQuery({ name: 'phone', required: true, type: String })
  @ApiResponse({ status: 200, description: 'Статус заказа', type: OrderStatusItemResponse })
  async status(@Param('orderNumber') orderNumber: string, @Query('phone') phone: string) {
    const order = await this.getOrder.execute(orderNumber, phone);
    return { orderNumber: order.orderNumber, status: order.status, total: order.total };
  }
}
