'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/shared/api/queries';
import { getPrimaryColorHsl } from '@market/shared-utils';

function hslToComponents(hsl: string): { h: number; s: number; l: number } {
  const [h, s, l] = hsl.split(' ').map(parseFloat);
  return { h, s, l };
}

export function PrimaryColorProvider({ children }: { children: React.ReactNode }) {
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });

  useEffect(() => {
    if (!settings?.primaryColor) return;
    const hsl = getPrimaryColorHsl(settings.primaryColor);
    const { h, s, l } = hslToComponents(hsl);
    document.documentElement.style.setProperty('--color-primary', `${h} ${s}% ${l}%`);
    document.documentElement.style.setProperty('--color-primary-hover', `${h} ${s}% ${Math.max(l - 8, 10)}%`);
    document.documentElement.style.setProperty('--color-primary-light', `${h} ${s}% 95%`);
    try { localStorage.setItem('market-primary', settings.primaryColor); } catch {}
  }, [settings?.primaryColor]);

  return <>{children}</>;
}
