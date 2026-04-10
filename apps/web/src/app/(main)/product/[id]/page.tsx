import type { Metadata } from 'next'
import { serverFetch } from '@/shared/api/server'
import ProductView from './product-view'

interface Product {
  id: string
  name: string
  slug: string
  description?: string | null
  meta?: { title?: string; description?: string }
  price: number
  oldPrice?: number | null
  inStock: boolean
  images?: { url: string }[]
}

type Props = { params: Promise<{ id: string }> }

async function getProduct(id: string) {
  return serverFetch<Product>(`/products/${id}`)
}

interface Settings { storeName: string }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const [product, settings] = await Promise.all([
    getProduct(id),
    serverFetch<Settings>('/settings'),
  ])
  const store = settings?.storeName || 'Market'

  if (!product) return { title: `Товар не найден | ${store}` }

  const title = product.meta?.title || `${product.name} — купить | ${store}`
  const description = product.meta?.description || product.description || `${product.name} по цене ${product.price} сом. Доставка по Бишкеку. ${store}.`
  const image = product.images?.[0]?.url
  const baseUrl = process.env.WEB_URL || 'http://localhost:3000'

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: `${baseUrl}/product/${product.id}`,
      ...(image && { images: [{ url: image }] }),
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const product = await getProduct(id)
  const baseUrl = process.env.WEB_URL || 'http://localhost:3000'

  const jsonLd = product ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.meta?.description || undefined,
    image: product.images?.[0]?.url,
    url: `${baseUrl}/product/${product.id}`,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'KGS',
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  } : null

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductView />
    </>
  )
}
