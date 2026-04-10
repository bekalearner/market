import { Module } from '@nestjs/common';
import { ORDER_REPOSITORY } from '../domain/ordering/repositories/order.repository';
import { PrismaOrderRepository } from '../infrastructure/persistence/repositories/prisma-order.repository';
import { CreateOrderHandler, GetOrderHandler, ListOrdersHandler, UpdateOrderStatusHandler, EditOrderItemsHandler } from '../application/ordering/handlers/order.handlers';
import { OrderCalculationService } from '../application/ordering/services/order-calculation.service';
import { OrdersController } from '../presentation/controllers/ordering/orders.controller';
import { AdminOrdersController } from '../presentation/controllers/admin/admin-orders.controller';
import { BotController } from '../presentation/controllers/internal/bot.controller';
import { AuthModule } from '../infrastructure/auth/auth.module';
import { TelegramModule } from '../infrastructure/telegram/telegram.module';
import { CatalogModule } from './catalog.module';
import { PromotionModule } from './promotion.module';
import { ContentModule } from './content.module';
import { IdentityModule } from './identity.module';

@Module({
  imports: [AuthModule, TelegramModule, CatalogModule, PromotionModule, ContentModule, IdentityModule],
  controllers: [OrdersController, AdminOrdersController, BotController],
  providers: [
    { provide: ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    OrderCalculationService,
    CreateOrderHandler, GetOrderHandler, ListOrdersHandler, UpdateOrderStatusHandler, EditOrderItemsHandler,
  ],
  exports: [ORDER_REPOSITORY],
})
export class OrderingModule {}
