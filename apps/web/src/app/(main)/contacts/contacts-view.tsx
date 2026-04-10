'use client';
import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/shared/api/queries';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import { Phone, MessageCircle, Send, Mail, MapPin, Clock } from 'lucide-react';

export default function ContactsView() {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });

  const contactItems = [
    settings?.phone && { icon: Phone, label: 'Телефон', value: settings.phone },
    settings?.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: settings.whatsapp },
    settings?.telegram && { icon: Send, label: 'Telegram', value: settings.telegram },
    settings?.email && { icon: Mail, label: 'Email', value: settings.email },
    settings?.address && { icon: MapPin, label: 'Адрес', value: settings.address },
    settings?.workingHours && { icon: Clock, label: 'Режим работы', value: settings.workingHours },
  ].filter(Boolean) as { icon: React.ComponentType<{ className?: string }>; label: string; value: string }[];

  const mapUrl = settings?.mapLat && settings?.mapLng
    ? `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2924!2d${settings.mapLng}!3d${settings.mapLat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z!5e0!3m2!1sru!2skg!4v1`
    : null;

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Контакты' }]} />
      <h1 className="text-2xl font-bold mb-6">Контакты</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          {contactItems.map((item) => (
            <div key={item.label} className="flex items-start gap-4 rounded-xl border border-border bg-white p-4">
              <item.icon className="h-6 w-6 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-secondary">{item.label}</p>
                <p className="font-medium text-sm">{item.value}</p>
              </div>
            </div>
          ))}

          <div className="flex gap-2 mt-4">
            {settings?.instagram && <a href={settings.instagram.startsWith('http') ? settings.instagram : `https://instagram.com/${settings.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary transition-colors">Instagram</a>}
            {settings?.telegram && <a href={`https://t.me/${settings.telegram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary transition-colors">Telegram</a>}
            {settings?.whatsapp && <a href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary hover:text-primary transition-colors">WhatsApp</a>}
          </div>
        </div>

        {mapUrl && (
          <div className="rounded-xl overflow-hidden border border-border h-[400px]">
            <iframe src={mapUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" />
          </div>
        )}
      </div>
    </div>
  );
}
