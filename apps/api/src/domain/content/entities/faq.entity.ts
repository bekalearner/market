export class FaqEntity {
  constructor(
    public readonly id: string,
    public question: string,
    public answer: string,
    public sortOrder: number,
    public isActive: boolean,
    public readonly createdAt: Date,
  ) {}
}
