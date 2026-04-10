import { Injectable, Inject } from '@nestjs/common';
import { DELIVERY_METHOD_REPOSITORY } from '../../../domain/content/repositories/delivery-method.repository';
import type { IDeliveryMethodRepository } from '../../../domain/content/repositories/delivery-method.repository';
import { DeliveryMethodEntity } from '../../../domain/content/entities/delivery-method.entity';
import { CreateDeliveryMethodDto, UpdateDeliveryMethodDto } from '../../../presentation/dto/delivery-method.dto';

@Injectable()
export class ListDeliveryMethodsHandler {
  constructor(@Inject(DELIVERY_METHOD_REPOSITORY) private readonly repo: IDeliveryMethodRepository) {}
  async execute(activeOnly?: boolean) { return this.repo.findAll(activeOnly); }
}

@Injectable()
export class CreateDeliveryMethodHandler {
  constructor(@Inject(DELIVERY_METHOD_REPOSITORY) private readonly repo: IDeliveryMethodRepository) {}
  async execute(data: CreateDeliveryMethodDto) { return this.repo.create(data as Omit<DeliveryMethodEntity, 'id'>); }
}

@Injectable()
export class UpdateDeliveryMethodHandler {
  constructor(@Inject(DELIVERY_METHOD_REPOSITORY) private readonly repo: IDeliveryMethodRepository) {}
  async execute(id: string, data: UpdateDeliveryMethodDto) { return this.repo.update(id, data as Partial<DeliveryMethodEntity>); }
}

@Injectable()
export class DeleteDeliveryMethodHandler {
  constructor(@Inject(DELIVERY_METHOD_REPOSITORY) private readonly repo: IDeliveryMethodRepository) {}
  async execute(id: string) { await this.repo.delete(id); return { success: true }; }
}
