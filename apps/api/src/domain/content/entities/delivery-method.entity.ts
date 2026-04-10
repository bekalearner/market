export class DeliveryMethodEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public description: string | null,
    public price: number,
    public freeFrom: number | null,
    public sortOrder: number,
    public isActive: boolean,
  ) {}
}
