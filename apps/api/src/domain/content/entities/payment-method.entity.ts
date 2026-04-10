export class PaymentMethodEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public description: string | null,
    public icon: string | null,
    public sortOrder: number,
    public isActive: boolean,
  ) {}
}
