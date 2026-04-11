'use client';

import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/shared/api/queries';
import { Shield, Truck, RotateCcw, MessageCircle } from 'lucide-react';

const featureIcons = [Truck, Shield, RotateCcw, MessageCircle];

export function Advantages() {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const about = settings?.aboutContent as { features?: { title: string; text: string }[] } | null;
  const features = about?.features ?? [];

  if (!features.length) return null;

  return (
    <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {features.map((item, i) => {
        const Icon = featureIcons[i % featureIcons.length];
        return (
          <div key={item.title} className="flex flex-col items-center text-center p-4 rounded-xl bg-surface border border-border">
            <Icon className="h-8 w-8 text-primary mb-2" />
            <h3 className="font-medium text-sm">{item.title}</h3>
            <p className="text-xs text-secondary mt-1">{item.text}</p>
          </div>
        );
      })}
    </section>
  );
}
