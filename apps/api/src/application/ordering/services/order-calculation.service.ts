import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from '../../../domain/catalog/repositories/product.repository';
import type { IProductRepository } from '../../../domain/catalog/repositories/product.repository';
import { PROMO_CODE_REPOSITORY } from '../../../domain/promotion/repositories/promo-code.repository';
import type { IPromoCodeRepository } from '../../../domain/promotion/repositories/promo-code.repository';
import { DELIVERY_METHOD_REPOSITORY } from '../../../domain/content/repositories/delivery-method.repository';
import type { IDeliveryMethodRepository } from '../../../domain/content/repositories/delivery-method.repository';
import { PAYMENT_METHOD_REPOSITORY } from '../../../domain/content/repositories/payment-method.repository';
import type { IPaymentMethodRepository } from '../../../domain/content/repositories/payment-method.repository';

export interface OrderItemInput { productId: string; variantId?: string; quantity: number; }
export interface CalculatedOrderItem { productId: string; variantId: string | null; name: string; variantName: string | null; price: number; quantity: number; total: number; }
export interface OrderCalculation {
  items: CalculatedOrderItem[];
  subtotal: number;
  discount: number;
  promoCodeId: string | null;
  promoCode: string | null;
  deliveryCost: number;
  deliveryMethodName: string | null;
  paymentMethodName: string | null;
  total: number;
}

@Injectable()
export class OrderCalculationService {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepo: IProductRepository,
    @Inject(PROMO_CODE_REPOSITORY) private readonly promoRepo: IPromoCodeRepository,
    @Inject(DELIVERY_METHOD_REPOSITORY) private readonly deliveryMethodRepo: IDeliveryMethodRepository,
    @Inject(PAYMENT_METHOD_REPOSITORY) private readonly paymentMethodRepo: IPaymentMethodRepository,
  ) {}

  async calculateItems(inputItems: OrderItemInput[]): Promise<{ items: CalculatedOrderItem[]; subtotal: number }> {
    const products = await this.productRepo.findByIds(inputItems.map((i) => i.productId));
    if (products.length !== inputItems.length) throw new BadRequestException('Некоторые товары не найдены');

    const items: CalculatedOrderItem[] = [];
    let subtotal = 0;

    for (const input of inputItems) {
      const product = products.find((p) => p.id === input.productId);
      if (!product || !product.inStock) throw new BadRequestException(`Товар "${product?.name || input.productId}" недоступен`);

      let price = product.price;
      let variantName: string | null = null;
      if (input.variantId) {
        const variant = product.variants.find((v) => v.id === input.variantId);
        if (variant) { price = variant.price; variantName = variant.name; }
      }

      const total = price * input.quantity;
      subtotal += total;
      items.push({ productId: input.productId, variantId: input.variantId || null, name: product.name, variantName, price, quantity: input.quantity, total });
    }

    return { items, subtotal };
  }

  async applyPromoCode(code: string | null | undefined, subtotal: number): Promise<{ discount: number; promoCodeId: string | null; promoCode: string | null }> {
    if (!code) return { discount: 0, promoCodeId: null, promoCode: null };
    const promo = await this.promoRepo.findByCode(code);
    if (!promo || !promo.isValid()) return { discount: 0, promoCodeId: null, promoCode: null };
    const discount = promo.calculateDiscount(subtotal);
    await this.promoRepo.incrementUsage(promo.id);
    return { discount, promoCodeId: promo.id, promoCode: promo.code };
  }

  async resolveDelivery(deliveryMethodId: string | null | undefined, subtotal: number): Promise<{ deliveryCost: number; deliveryMethodName: string | null }> {
    if (!deliveryMethodId) return { deliveryCost: 0, deliveryMethodName: null };
    const dm = await this.deliveryMethodRepo.findById(deliveryMethodId);
    if (!dm) return { deliveryCost: 0, deliveryMethodName: null };
    const deliveryCost = dm.freeFrom && subtotal >= dm.freeFrom ? 0 : dm.price;
    return { deliveryCost, deliveryMethodName: dm.name };
  }

  async resolvePayment(paymentMethodId: string | null | undefined): Promise<string | null> {
    if (!paymentMethodId) return null;
    const pm = await this.paymentMethodRepo.findById(paymentMethodId);
    return pm?.name ?? null;
  }
}
