export const CACHE_TTL = {
  categories: 300,
  attributeGroups: 300,
  products: 120,
  homepage: 180,
  dashboard: 60,
} as const;

export const CACHE_PATTERNS = {
  categories: 'categories:*',
  attributeGroups: 'attribute-groups:*',
  products: 'products:*',
} as const;
