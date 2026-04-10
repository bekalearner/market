export type BannerType = 'HERO' | 'PROMO';

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  imageMobile?: string;
  linkUrl?: string;
  buttonText?: string;
  type: BannerType;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string;
  endsAt?: string;
  createdAt: string;
  updatedAt: string;
}
