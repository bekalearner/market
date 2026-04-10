import { Controller, Get, Post, Body, Query, UseGuards, Inject, UnauthorizedException, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import * as bcrypt from 'bcryptjs';
import { InternalKeyGuard } from '../../guards/internal-key.guard';
import { ListOrdersHandler } from '../../../application/ordering/handlers/order.handlers';
import { ORDER_REPOSITORY } from '../../../domain/ordering/repositories/order.repository';
import type { IOrderRepository } from '../../../domain/ordering/repositories/order.repository';
import { USER_REPOSITORY } from '../../../domain/identity/repositories/user.repository';
import type { IUserRepository } from '../../../domain/identity/repositories/user.repository';
import { STORE_SETTINGS_REPOSITORY } from '../../../domain/content/repositories/store-settings.repository';
import type { IStoreSettingsRepository } from '../../../domain/content/repositories/store-settings.repository';
import { OrderListResponse, OrderCountsItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Internal / Bot')
@Controller('internal/bot')
@UseGuards(InternalKeyGuard)
export class BotController {
  constructor(
    private readonly listOrders: ListOrdersHandler,
    @Inject(ORDER_REPOSITORY) private readonly orderRepo: IOrderRepository,
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    @Inject(STORE_SETTINGS_REPOSITORY) private readonly settingsRepo: IStoreSettingsRepository,
  ) {}

  @Post('auth')
  @HttpCode(200)
  @ApiOperation({ summary: 'Авторизация бота (привязка chatId)' })
  @ApiResponse({ status: 200, description: 'Бот активирован', type: ApiSuccessResponse })
  @ApiResponse({ status: 401, description: 'Неверные учётные данные', type: ApiErrorResponse })
  async auth(@Body() body: { username: string; password: string; chatId: string }) {
    const user = await this.userRepo.findByUsername(body.username);
    if (!user || !user.isActive) throw new UnauthorizedException('Неверные учётные данные');

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Неверные учётные данные');

    if (user.role !== 'ADMIN') throw new UnauthorizedException('Только администратор может активировать бота');

    await this.settingsRepo.update({ telegramChatId: body.chatId });

    return { success: true, displayName: user.displayName };
  }

  @Post('deactivate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Деактивация бота (отвязка chatId)' })
  @ApiResponse({ status: 200, description: 'Бот деактивирован', type: ApiSuccessResponse })
  async deactivate() {
    await this.settingsRepo.update({ telegramChatId: null });
    return { success: true };
  }

  @Get('chat-id')
  @ApiOperation({ summary: 'Получить текущий chatId' })
  async getChatId() {
    const settings = await this.settingsRepo.get();
    return { chatId: settings.telegramChatId };
  }

  @Get('orders')
  @ApiOperation({ summary: 'Список заказов (бот)' })
  @ApiQuery({ name: 'status', required: false, type: String, description: 'Фильтр по статусу' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Количество' })
  @ApiResponse({ status: 200, description: 'Список заказов', type: OrderListResponse })
  async orders(
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    const result = await this.listOrders.execute(
      { status: status?.toUpperCase() },
      1,
      Number(limit) || 10,
    );
    return result;
  }

  @Get('orders/counts')
  @ApiOperation({ summary: 'Количество заказов по статусам' })
  @ApiResponse({ status: 200, description: 'Количество заказов по статусам', type: OrderCountsItemResponse })
  async orderCounts() {
    return this.orderRepo.countByStatus();
  }
}
