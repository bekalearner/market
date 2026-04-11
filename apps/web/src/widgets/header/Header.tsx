'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Heart, ShoppingCart, Menu, X, MapPin, Phone, LayoutGrid, Truck, Info, MessageCircle } from 'lucide-react';
import { Logo } from '@/shared/ui/Logo';
import { categoryApi, settingsApi } from '@/shared/api/queries';
import type { Category } from '@/entities/category';
import { MegaMenu } from '@/widgets/mega-menu/MegaMenu';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from '@/shared/ui/ThemeToggle';
import { useCartStore } from '@/features/cart/store';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: categoryApi.getTree });
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const totalItemsRaw = useCartStore((s) => s.totalItems());
  const [totalItems, setTotalItems] = useState(0);
  useEffect(() => setTotalItems(totalItemsRaw), [totalItemsRaw]);

  const storeName = settings?.storeName || 'Market';

  return (
    <header className="sticky top-0 z-50 bg-surface shadow-sm dark:shadow-none dark:border-b dark:border-border">
      {/* ─── Top info bar (desktop only) ─── */}
      <div className="border-b border-border hidden lg:block">
        <div className="container flex items-center justify-between py-1.5 text-xs text-secondary">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Бишкек</span>
            <Link href="/delivery" className="hover:text-primary transition-colors">Доставка</Link>
            <Link href="/about" className="hover:text-primary transition-colors">О компании</Link>
            <Link href="/contacts" className="hover:text-primary transition-colors">Контакты</Link>
          </div>
          <a href={`tel:${settings?.phone || '+996555123456'}`} className="flex items-center gap-1 font-medium text-dark hover:text-primary transition-colors">
            <Phone className="h-3 w-3" /> {settings?.phone || '+996 555 123 456'}
          </a>
        </div>
      </div>

      {/* ─── Mobile header (< lg) ─── */}
      <div className="lg:hidden border-b border-border">
        <div className="container flex items-center justify-between py-2.5">
          {/* Left: burger + logo */}
          <div className="flex items-center gap-2">
            <button className="p-1 -ml-1" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Меню">
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            {settings?.logoUrl ? (
              <Logo logoUrl={settings.logoUrl} storeName={storeName} />
            ) : (
              <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white text-sm font-black">
                {storeName[0]}
              </Link>
            )}
          </div>

          {/* Right: catalog + search + cart */}
          <div className="flex items-center gap-1.5">
            <Link href="/catalog" className="flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-white">
              <LayoutGrid className="h-3.5 w-3.5" /> Каталог
            </Link>
            <SearchBar />
            <ThemeToggle />
            <Link href="/favorites" className="p-1.5 text-secondary hover:text-primary transition-colors" aria-label="Избранное">
              <Heart className="h-5 w-5" />
            </Link>
            <Link href="/cart" className="relative p-1.5 text-secondary hover:text-primary transition-colors" aria-label="Корзина">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white px-0.5">{totalItems}</span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Desktop header (>= lg) ─── */}
      <div className="hidden lg:block border-b border-border">
        <div className="container flex items-center gap-4 py-3">
          {/* Logo */}
          {settings?.logoUrl ? (
            <Logo logoUrl={settings.logoUrl} storeName={storeName} />
          ) : (
            <Link href="/" className="text-xl font-black whitespace-nowrap uppercase shrink-0">
              {storeName}
            </Link>
          )}

          {/* Catalog button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover transition-colors shrink-0"
          >
            <LayoutGrid className="h-4 w-4" /> Каталог
          </button>

          {/* Search */}
          <SearchBar />

          {/* Actions */}
          <div className="flex items-center gap-4 shrink-0">
            <ThemeToggle />
            <Link href="/favorites" className="flex flex-col items-center text-xs text-secondary hover:text-primary transition-colors">
              <Heart className="h-5 w-5" />
              <span className="mt-0.5">Избранное</span>
            </Link>
            <Link href="/cart" className="relative flex flex-col items-center text-xs text-secondary hover:text-primary transition-colors">
              <div className="relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white">{totalItems}</span>
                )}
              </div>
              <span className="mt-0.5">Корзина</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop: mega menu dropdown */}
      {menuOpen && <MegaMenu categories={categories || []} onClose={() => setMenuOpen(false)} />}

      {/* Mobile: slide-down menu */}
      {mobileMenuOpen && (
        <>
          <div className="fixed inset-0 top-[52px] z-40 bg-black/30 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
          <div className="lg:hidden absolute left-0 right-0 z-50 bg-surface border-b shadow-lg overflow-y-auto max-h-[calc(100vh-52px)]">
            <nav className="p-4 space-y-0.5">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-secondary/50 px-3 pb-1">Категории</p>
              {(categories || []).map((cat: Category) => (
                <Link key={cat.id} href={`/catalog/${cat.slug}`}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-surface/50 active:bg-gray-100 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}>
                  {cat.name}
                </Link>
              ))}

              <div className="border-t my-2" />
              <p className="text-[10px] font-semibold uppercase tracking-widest text-secondary/50 px-3 pb-1">Информация</p>

              <Link href="/delivery" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-surface/50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                <Truck className="h-4 w-4 text-secondary/70" /> Доставка и оплата
              </Link>
              <Link href="/about" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-surface/50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                <Info className="h-4 w-4 text-secondary/70" /> О компании
              </Link>
              <Link href="/contacts" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-surface/50 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                <MessageCircle className="h-4 w-4 text-secondary/70" /> Контакты
              </Link>

              {settings?.phone && (
                <>
                  <div className="border-t my-2" />
                  <a href={`tel:${settings.phone}`} className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-primary">
                    <Phone className="h-4 w-4" /> {settings.phone}
                  </a>
                </>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
