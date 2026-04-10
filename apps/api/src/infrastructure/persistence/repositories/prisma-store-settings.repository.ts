import { Injectable } from '@nestjs/common';
import { StoreSettings as PrismaStoreSettings, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IStoreSettingsRepository } from '../../../domain/content/repositories/store-settings.repository';
import { StoreSettingsEntity } from '../../../domain/content/entities/store-settings.entity';

@Injectable()
export class PrismaStoreSettingsRepository implements IStoreSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(data: PrismaStoreSettings): StoreSettingsEntity {
    return new StoreSettingsEntity(data.id, data.storeName, data.tagline, data.phone, data.whatsapp, data.telegram, data.email, data.address, data.workingHours, data.instagram, data.logoUrl, data.faviconUrl, data.mapLat ? Number(data.mapLat) : null, data.mapLng ? Number(data.mapLng) : null, data.primaryColor, data.aboutContent as Record<string, unknown> | null, data.telegramChatId, data.seoTitle, data.seoDescription, data.updatedAt);
  }

  async get() {
    let settings = await this.prisma.storeSettings.findUnique({ where: { id: 'main' } });
    if (!settings) {
      settings = await this.prisma.storeSettings.create({ data: { id: 'main' } });
    }
    return this.toEntity(settings);
  }

  async update(entity: Partial<StoreSettingsEntity>) {
    const data: Prisma.StoreSettingsUpdateInput = {};
    const fields = ['storeName', 'tagline', 'phone', 'whatsapp', 'telegram', 'email', 'address', 'workingHours', 'instagram', 'logoUrl', 'faviconUrl', 'mapLat', 'mapLng', 'primaryColor', 'aboutContent', 'telegramChatId', 'seoTitle', 'seoDescription'];
    for (const f of fields) { if ((entity as Record<string, unknown>)[f] !== undefined) (data as Record<string, unknown>)[f] = (entity as Record<string, unknown>)[f]; }
    const settings = await this.prisma.storeSettings.upsert({
      where: { id: 'main' }, update: data, create: { id: 'main', ...data } as Prisma.StoreSettingsCreateInput,
    });
    return this.toEntity(settings);
  }
}
