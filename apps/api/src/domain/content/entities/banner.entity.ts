export class BannerEntity {
  constructor(
    public readonly id: string,
    public title: string,
    public subtitle: string | null,
    public imageUrl: string,
    public imageMobile: string | null,
    public linkUrl: string | null,
    public buttonText: string | null,
    public type: string,
    public sortOrder: number,
    public isActive: boolean,
    public startsAt: Date | null,
    public endsAt: Date | null,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  isCurrentlyActive(): boolean {
    if (!this.isActive) return false;
    const now = new Date();
    if (this.startsAt && now < this.startsAt) return false;
    if (this.endsAt && now > this.endsAt) return false;
    return true;
  }
}
