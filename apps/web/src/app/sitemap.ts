import type { MetadataRoute } from 'next'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
const BASE_URL = process.env.WEB_URL || 'http://localhost:3000'

interface Product { id: string; updatedAt?: string }
interface Category { slug: string; children?: Category[] }

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/api${path}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    const json = await res.json()
    return (json.data ?? json) as T
  } catch {
    return null
  }
}

function flattenCategories(categories: Category[]): string[] {
  const slugs: string[] = []
  for (const cat of categories) {
    slugs.push(cat.slug)
    if (cat.children) slugs.push(...flattenCategories(cat.children))
  }
  return slugs
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE_URL}/catalog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/contacts`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/delivery`, changeFrequency: 'monthly', priority: 0.5 },
  ]

  const categories = await fetchJson<Category[]>('/categories')
  if (categories) {
    for (const slug of flattenCategories(categories)) {
      entries.push({
        url: `${BASE_URL}/catalog/${slug}`,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
  }

  const products = await fetchJson<{ items: Product[] }>('/products?limit=1000')
  const productList = products?.items ?? (products as unknown as Product[]) ?? []
  for (const p of productList) {
    entries.push({
      url: `${BASE_URL}/product/${p.id}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  return entries
}
