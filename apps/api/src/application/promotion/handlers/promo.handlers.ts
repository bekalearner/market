import { Injectable, Inject } from '@nestjs/common';
import { PROMO_CODE_REPOSITORY } from '../../../domain/promotion/repositories/promo-code.repository';
import type { IPromoCodeRepository } from '../../../domain/promotion/repositories/promo-code.repository';
import { PromoCodeEntity } from '../../../domain/promotion/entities/promo-code.entity';
import { CreatePromoCodeDto, UpdatePromoCodeDto } from '../../../presentation/dto/promo-code.dto';

@Injectable()
export class ValidatePromoCodeHandler {
  constructor(@Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository) {}

  async execute(data: { code: string; items: { productId: string; categoryId?: string; price?: number; quantity?: number }[] }) {
    const promo = await this.repo.findByCode(data.code);
    if (!promo) return { valid: false, discount: 0, message: 'Промокод не найден' };
    if (!promo.isValid()) return { valid: false, discount: 0, message: 'Промокод недействителен или истёк' };

    const orderAmount = data.items.reduce((sum, i) => sum + (i.price ?? 0) * (i.quantity ?? 1), 0);
    if (promo.minOrderAmount && orderAmount < promo.minOrderAmount) {
      return { valid: false, discount: 0, message: `Минимальная сумма заказа: ${promo.minOrderAmount} сом` };
    }

    if (promo.categoryId) {
      const hasCategory = data.items.some((i) => i.categoryId === promo.categoryId);
      if (!hasCategory) return { valid: false, discount: 0, message: 'Промокод не применим к товарам в корзине' };
    }
    if (promo.productId) {
      const hasProduct = data.items.some((i) => i.productId === promo.productId);
      if (!hasProduct) return { valid: false, discount: 0, message: 'Промокод не применим к товарам в корзине' };
    }

    const discount = promo.calculateDiscount(orderAmount);
    return { valid: true, discount, message: `Скидка: ${discount} сом` };
  }
}

@Injectable()
export class ListPromoCodesHandler {
  constructor(@Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository) {}
  async execute(page: number = 1, limit: number = 20, isActive?: boolean) {
    const r = await this.repo.findAllAdmin({ isActive }, page, limit);
    return { ...r, page, limit };
  }
}

@Injectable()
export class CreatePromoCodeHandler {
  constructor(@Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository) {}
  async execute(data: CreatePromoCodeDto) { return this.repo.create(data as unknown as Omit<PromoCodeEntity, 'id' | 'createdAt'>); }
}

@Injectable()
export class UpdatePromoCodeHandler {
  constructor(@Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository) {}
  async execute(id: string, data: UpdatePromoCodeDto) { return this.repo.update(id, data as Partial<PromoCodeEntity>); }
}

@Injectable()
export class DeletePromoCodeHandler {
  constructor(@Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository) {}
  async execute(id: string) { await this.repo.delete(id); return { success: true }; }
}
