import { Injectable, Inject } from '@nestjs/common';
import { PAYMENT_METHOD_REPOSITORY } from '../../../domain/content/repositories/payment-method.repository';
import type { IPaymentMethodRepository } from '../../../domain/content/repositories/payment-method.repository';
import { PaymentMethodEntity } from '../../../domain/content/entities/payment-method.entity';
import { CreatePaymentMethodDto, UpdatePaymentMethodDto } from '../../../presentation/dto/payment-method.dto';

@Injectable()
export class ListPaymentMethodsHandler {
  constructor(@Inject(PAYMENT_METHOD_REPOSITORY) private readonly repo: IPaymentMethodRepository) {}
  async execute(activeOnly?: boolean) { return this.repo.findAll(activeOnly); }
}

@Injectable()
export class CreatePaymentMethodHandler {
  constructor(@Inject(PAYMENT_METHOD_REPOSITORY) private readonly repo: IPaymentMethodRepository) {}
  async execute(data: CreatePaymentMethodDto) { return this.repo.create(data as Omit<PaymentMethodEntity, 'id'>); }
}

@Injectable()
export class UpdatePaymentMethodHandler {
  constructor(@Inject(PAYMENT_METHOD_REPOSITORY) private readonly repo: IPaymentMethodRepository) {}
  async execute(id: string, data: UpdatePaymentMethodDto) { return this.repo.update(id, data as Partial<PaymentMethodEntity>); }
}

@Injectable()
export class DeletePaymentMethodHandler {
  constructor(@Inject(PAYMENT_METHOD_REPOSITORY) private readonly repo: IPaymentMethodRepository) {}
  async execute(id: string) { await this.repo.delete(id); return { success: true }; }
}
