import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './infrastructure/persistence/prisma/prisma.module';
import { RedisModule } from './infrastructure/cache/redis.module';
import { AuthModule } from './infrastructure/auth/auth.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { TelegramModule } from './infrastructure/telegram/telegram.module';
import { IdentityModule } from './modules/identity.module';
import { CatalogModule } from './modules/catalog.module';
import { OrderingModule } from './modules/ordering.module';
import { PromotionModule } from './modules/promotion.module';
import { ContentModule } from './modules/content.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    PrismaModule,
    RedisModule,
    AuthModule,
    StorageModule,
    TelegramModule,
    IdentityModule,
    CatalogModule,
    OrderingModule,
    PromotionModule,
    ContentModule,
  ],
})
export class AppModule {}
