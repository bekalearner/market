export const bannerKeys = {
  key: () => ['banners'] as const,
  list: (type?: string) => [...bannerKeys.key(), 'list', type] as const,
}
