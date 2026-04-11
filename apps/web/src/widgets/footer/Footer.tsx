'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Instagram, Send, MessageCircle, Phone, Mail, MapPin } from 'lucide-react';
import { settingsApi } from '@/shared/api/queries';
import { Logo } from '@/shared/ui/Logo';

export function Footer() {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const year = new Date().getFullYear();
  const storeName = settings?.storeName || 'Market';

  return (
    <footer className="bg-[#111113] text-white mt-12">
      <div className="container py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo */}
          <div>
            <Logo logoUrl={settings?.logoUrl} storeName={storeName} variant="light" />
            <p className="mt-2 text-sm text-gray-400">{settings?.tagline || 'Всё для вашего дома'}</p>
            <div className="mt-4 flex gap-3">
              {settings?.instagram && (
                <a href={`https://instagram.com/${settings.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors"><Instagram className="h-5 w-5" /></a>
              )}
              {settings?.telegram && (
                <a href={`https://t.me/${settings.telegram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors"><Send className="h-5 w-5" /></a>
              )}
              {settings?.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors"><MessageCircle className="h-5 w-5" /></a>
              )}
            </div>
          </div>

          {/* Catalog */}
          <div>
            <h3 className="font-semibold mb-3">Каталог</h3>
            <nav className="space-y-2 text-sm text-gray-400">
              <Link href="/catalog" className="block hover:text-white">Все категории</Link>
            </nav>
          </div>

          {/* Buyers */}
          <div>
            <h3 className="font-semibold mb-3">Покупателям</h3>
            <nav className="space-y-2 text-sm text-gray-400">
              <Link href="/about" className="block hover:text-white">О компании</Link>
              <Link href="/delivery" className="block hover:text-white">Доставка и оплата</Link>
              <Link href="/contacts" className="block hover:text-white">Контакты</Link>
            </nav>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="font-semibold mb-3">Контакты</h3>
            <div className="space-y-2 text-sm text-gray-400">
              {settings?.phone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {settings.phone}</p>}
              {settings?.email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {settings.email}</p>}
              {settings?.address && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {settings.address}</p>}
              {settings?.workingHours && <p className="text-xs text-gray-500">{settings.workingHours}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container flex flex-col sm:flex-row items-center justify-between py-4 text-xs text-gray-500">
          <p>&copy; {year} {storeName}. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}
