export const categoryKeys = {
  key: () => ['admin-categories'] as const,
  list: () => [...categoryKeys.key(), 'list'] as const,
}
