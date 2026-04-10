import { StoreSettingsEntity } from '../entities/store-settings.entity';

export interface IStoreSettingsRepository {
  get(): Promise<StoreSettingsEntity>;
  update(entity: Partial<StoreSettingsEntity>): Promise<StoreSettingsEntity>;
}

export const STORE_SETTINGS_REPOSITORY = 'IStoreSettingsRepository';
