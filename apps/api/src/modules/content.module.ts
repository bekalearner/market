import { Module } from '@nestjs/common';
import { FAQ_REPOSITORY } from '../domain/content/repositories/faq.repository';
import { BANNER_REPOSITORY } from '../domain/content/repositories/banner.repository';
import { STORE_SETTINGS_REPOSITORY } from '../domain/content/repositories/store-settings.repository';
import { DELIVERY_METHOD_REPOSITORY } from '../domain/content/repositories/delivery-method.repository';
import { PAYMENT_METHOD_REPOSITORY } from '../domain/content/repositories/payment-method.repository';
import { ORDER_REPOSITORY } from '../domain/ordering/repositories/order.repository';
import { PrismaFaqRepository } from '../infrastructure/persistence/repositories/prisma-faq.repository';
import { PrismaBannerRepository } from '../infrastructure/persistence/repositories/prisma-banner.repository';
import { PrismaStoreSettingsRepository } from '../infrastructure/persistence/repositories/prisma-store-settings.repository';
import { PrismaDeliveryMethodRepository } from '../infrastructure/persistence/repositories/prisma-delivery-method.repository';
import { PrismaPaymentMethodRepository } from '../infrastructure/persistence/repositories/prisma-payment-method.repository';
import { PrismaOrderRepository } from '../infrastructure/persistence/repositories/prisma-order.repository';
import { ListBannersHandler, CreateBannerHandler, UpdateBannerHandler, DeleteBannerHandler, ReorderBannersHandler, GetStoreSettingsHandler, UpdateStoreSettingsHandler, ListDeliveryMethodsHandler, CreateDeliveryMethodHandler, UpdateDeliveryMethodHandler, DeleteDeliveryMethodHandler, ListPaymentMethodsHandler, CreatePaymentMethodHandler, UpdatePaymentMethodHandler, DeletePaymentMethodHandler } from '../application/content/handlers/content.handlers';
import { GetDashboardHandler } from '../application/content/handlers/dashboard.handler';
import { FaqController } from '../presentation/controllers/content/faq.controller';
import { BannersController } from '../presentation/controllers/content/banners.controller';
import { SettingsController } from '../presentation/controllers/content/settings.controller';
import { DeliveryController } from '../presentation/controllers/content/delivery.controller';
import { PaymentController } from '../presentation/controllers/content/payment.controller';
import { AdminBannersController } from '../presentation/controllers/admin/admin-banners.controller';
import { AdminFaqController } from '../presentation/controllers/admin/admin-faq.controller';
import { AdminSettingsController } from '../presentation/controllers/admin/admin-settings.controller';
import { AdminDeliveryController } from '../presentation/controllers/admin/admin-delivery.controller';
import { AdminPaymentController } from '../presentation/controllers/admin/admin-payment.controller';
import { AdminAboutController } from '../presentation/controllers/admin/admin-about.controller';
import { AdminReportController } from '../presentation/controllers/admin/admin-report.controller';
import { GetSalesReportHandler } from '../application/content/handlers/report.handler';
import { AdminDashboardController } from '../presentation/controllers/admin/admin-dashboard.controller';
import { AuthModule } from '../infrastructure/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [
    FaqController, BannersController, SettingsController, DeliveryController, PaymentController,
    AdminBannersController, AdminFaqController, AdminSettingsController, AdminAboutController, AdminReportController, AdminDeliveryController, AdminPaymentController, AdminDashboardController,
  ],
  providers: [
    { provide: FAQ_REPOSITORY, useClass: PrismaFaqRepository },
    { provide: BANNER_REPOSITORY, useClass: PrismaBannerRepository },
    { provide: STORE_SETTINGS_REPOSITORY, useClass: PrismaStoreSettingsRepository },
    { provide: DELIVERY_METHOD_REPOSITORY, useClass: PrismaDeliveryMethodRepository },
    { provide: PAYMENT_METHOD_REPOSITORY, useClass: PrismaPaymentMethodRepository },
    { provide: ORDER_REPOSITORY, useClass: PrismaOrderRepository },
    ListBannersHandler, CreateBannerHandler, UpdateBannerHandler, DeleteBannerHandler, ReorderBannersHandler,
    GetStoreSettingsHandler, UpdateStoreSettingsHandler,
    ListDeliveryMethodsHandler, CreateDeliveryMethodHandler, UpdateDeliveryMethodHandler, DeleteDeliveryMethodHandler,
    ListPaymentMethodsHandler, CreatePaymentMethodHandler, UpdatePaymentMethodHandler, DeletePaymentMethodHandler,
    GetDashboardHandler, GetSalesReportHandler,
  ],
  exports: [DELIVERY_METHOD_REPOSITORY, PAYMENT_METHOD_REPOSITORY, STORE_SETTINGS_REPOSITORY],
})
export class ContentModule {}
