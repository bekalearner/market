export const categoryKeys = {
  key: () => ['categories'] as const,
  tree: () => [...categoryKeys.key(), 'tree'] as const,
  bySlug: (slug: string) => [...categoryKeys.key(), 'slug', slug] as const,
}
