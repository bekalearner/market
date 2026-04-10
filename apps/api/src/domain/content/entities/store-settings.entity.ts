export class StoreSettingsEntity {
  constructor(
    public readonly id: string,
    public storeName: string,
    public tagline: string,
    public phone: string,
    public whatsapp: string | null,
    public telegram: string | null,
    public email: string | null,
    public address: string | null,
    public workingHours: string | null,
    public instagram: string | null,
    public logoUrl: string | null,
    public faviconUrl: string | null,
    public mapLat: number | null,
    public mapLng: number | null,
    public primaryColor: string | null,
    public aboutContent: Record<string, unknown> | null,
    public telegramChatId: string | null,
    public seoTitle: string | null,
    public seoDescription: string | null,
    public updatedAt: Date,
  ) {}
}
