import { Module } from '@nestjs/common';
import { PROMO_CODE_REPOSITORY } from '../domain/promotion/repositories/promo-code.repository';
import { PrismaPromoCodeRepository } from '../infrastructure/persistence/repositories/prisma-promo-code.repository';
import { ValidatePromoCodeHandler, ListPromoCodesHandler, CreatePromoCodeHandler, UpdatePromoCodeHandler, DeletePromoCodeHandler } from '../application/promotion/handlers/promo.handlers';
import { PromoController } from '../presentation/controllers/promotion/promo.controller';
import { AdminPromoCodesController } from '../presentation/controllers/admin/admin-promo-codes.controller';
import { AuthModule } from '../infrastructure/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [PromoController, AdminPromoCodesController],
  providers: [
    { provide: PROMO_CODE_REPOSITORY, useClass: PrismaPromoCodeRepository },
    ValidatePromoCodeHandler, ListPromoCodesHandler, CreatePromoCodeHandler, UpdatePromoCodeHandler, DeletePromoCodeHandler,
  ],
  exports: [PROMO_CODE_REPOSITORY],
})
export class PromotionModule {}
