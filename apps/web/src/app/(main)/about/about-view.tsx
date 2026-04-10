'use client';
import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/shared/api/queries';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import { Shield, Truck, RotateCcw, MessageCircle } from 'lucide-react';

const featureIcons = [Shield, Truck, RotateCcw, MessageCircle];

export default function AboutView() {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const about = settings?.aboutContent as { description?: string; features?: { title: string; text: string }[]; stats?: { value: string; label: string }[] } | null;

  if (!about) return null;

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'О компании' }]} />
      <h1 className="text-2xl font-bold mb-6">О компании</h1>

      {about.description && (
        <div className="prose max-w-none mb-10">
          {about.description.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      )}

      {about.features && about.features.length > 0 && (
        <>
          <h2 className="text-xl font-bold mb-4">Почему выбирают нас</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {about.features.map((item, i) => {
              const Icon = featureIcons[i % featureIcons.length];
              return (
                <div key={i} className="rounded-xl border border-border bg-white p-6">
                  <Icon className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-bold mb-1">{item.title}</h3>
                  <p className="text-sm text-secondary">{item.text}</p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {about.stats && about.stats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {about.stats.map((s, i) => (
            <div key={i} className="text-center py-6">
              <p className="text-3xl font-bold text-primary">{s.value}</p>
              <p className="text-sm text-secondary mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
