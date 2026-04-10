import { Module, forwardRef } from '@nestjs/common';
import { TelegramNotifierService } from './telegram-notifier.service';
import { STORE_SETTINGS_REPOSITORY } from '../../domain/content/repositories/store-settings.repository';
import { PrismaStoreSettingsRepository } from '../persistence/repositories/prisma-store-settings.repository';

@Module({
  providers: [
    TelegramNotifierService,
    { provide: STORE_SETTINGS_REPOSITORY, useClass: PrismaStoreSettingsRepository },
  ],
  exports: [TelegramNotifierService],
})
export class TelegramModule {}
