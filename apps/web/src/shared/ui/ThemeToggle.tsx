'use client';
import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';

const cycle = ['light', 'system', 'dark'] as const;
const icons = { light: Sun, system: Monitor, dark: Moon };
const labels = { light: 'Светлая', system: 'Авто', dark: 'Тёмная' };

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-5 w-5" />;

  const current = (theme ?? 'system') as typeof cycle[number];
  const next = cycle[(cycle.indexOf(current) + 1) % cycle.length];
  const Icon = icons[current] ?? Monitor;

  return (
    <button
      onClick={() => setTheme(next)}
      className="p-1.5 rounded-lg text-secondary hover:text-primary transition-colors"
      title={`Тема: ${labels[current] ?? 'Авто'}`}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
