export type DiscountTypeValue = 'PERCENTAGE' | 'FIXED';

export class PromoCodeEntity {
  constructor(
    public readonly id: string,
    public code: string,
    public discountType: DiscountTypeValue,
    public discountValue: number,
    public minOrderAmount: number | null,
    public maxDiscount: number | null,
    public usageLimit: number | null,
    public usageCount: number,
    public categoryId: string | null,
    public productId: string | null,
    public startsAt: Date,
    public expiresAt: Date,
    public isActive: boolean,
    public readonly createdAt: Date,
  ) {}

  isValid(): boolean {
    const now = new Date();
    return (
      this.isActive &&
      now >= this.startsAt &&
      now <= this.expiresAt &&
      (this.usageLimit === null || this.usageCount < this.usageLimit)
    );
  }

  calculateDiscount(amount: number): number {
    let discount = 0;
    if (this.discountType === 'PERCENTAGE') {
      discount = Math.round(amount * this.discountValue / 100);
      if (this.maxDiscount && discount > this.maxDiscount) {
        discount = this.maxDiscount;
      }
    } else {
      discount = this.discountValue;
    }
    return Math.min(discount, amount);
  }
}
