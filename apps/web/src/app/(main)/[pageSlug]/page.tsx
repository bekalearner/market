'use client';
import { useParams, notFound } from 'next/navigation';

export default function CMSPage() {
  const params = useParams();
  const slug = params.pageSlug as string;

  const knownRoutes = ['catalog', 'product', 'cart', 'checkout', 'search', 'favorites', 'about', 'delivery', 'contacts'];
  if (knownRoutes.includes(slug)) return null;

  return notFound();
}
