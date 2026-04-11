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
    ? `https://maps.google.com/maps?q=${settings.mapLat},${settings.mapLng}&z=16&output=embed&hl=ru`
    : null;

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Контакты' }]} />
      <h1 className="text-2xl font-bold mb-6">Контакты</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          {contactItems.map((item) => (
            <div key={item.label} className="flex items-start gap-4 rounded-xl border border-border bg-surface p-4">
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
