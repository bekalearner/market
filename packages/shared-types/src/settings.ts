export interface Advantage {
  icon: string;
  title: string;
  description: string;
}

export interface AboutContent {
  description: string;
  features: { icon?: string; title: string; text: string }[];
  stats: { value: string; label: string }[];
}

export interface StoreSettings {
  id: string;
  storeName: string;
  tagline: string;
  phone: string;
  whatsapp?: string;
  telegram?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  instagram?: string;
  logoUrl?: string;
  faviconUrl?: string;
  mapLat?: number;
  mapLng?: number;
  primaryColor?: string;
  aboutContent?: AboutContent;
  advantages?: Advantage[];
  seoTitle?: string;
  seoDescription?: string;
  updatedAt: string;
}
