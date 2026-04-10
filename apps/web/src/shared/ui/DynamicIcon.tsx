'use client';
import { icons as lucideIcons } from 'lucide-react';

interface DynamicIconProps {
  name?: string | null;
  className?: string;
  fallback?: React.ReactNode;
}

export function DynamicIcon({ name, className, fallback }: DynamicIconProps) {
  if (!name || !(name in lucideIcons)) return <>{fallback ?? null}</>;
  const Icon = lucideIcons[name as keyof typeof lucideIcons];
  return <Icon className={className} />;
}
