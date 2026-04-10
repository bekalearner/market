import { Injectable, Inject } from '@nestjs/common';
import { STORE_SETTINGS_REPOSITORY } from '../../../domain/content/repositories/store-settings.repository';
import type { IStoreSettingsRepository } from '../../../domain/content/repositories/store-settings.repository';
import { StoreSettingsEntity } from '../../../domain/content/entities/store-settings.entity';
import { UpdateStoreSettingsDto } from '../../../presentation/dto/settings.dto';

@Injectable()
export class GetStoreSettingsHandler {
  constructor(@Inject(STORE_SETTINGS_REPOSITORY) private readonly repo: IStoreSettingsRepository) {}
  async execute() { return this.repo.get(); }
}

@Injectable()
export class UpdateStoreSettingsHandler {
  constructor(@Inject(STORE_SETTINGS_REPOSITORY) private readonly repo: IStoreSettingsRepository) {}
  async execute(data: UpdateStoreSettingsDto) { return this.repo.update(data as Partial<StoreSettingsEntity>); }
}
