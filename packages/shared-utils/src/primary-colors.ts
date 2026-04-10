export const PRIMARY_COLORS: Record<string, { hsl: string; hex: string; hslRing: string }> = {
  orange:  { hsl: '25 95% 53%',  hex: '#f97316', hslRing: '25 95% 53%' },
  red:     { hsl: '0 84% 60%',   hex: '#ef4444', hslRing: '0 84% 60%' },
  rose:    { hsl: '347 77% 60%', hex: '#f43f5e', hslRing: '347 77% 60%' },
  violet:  { hsl: '258 90% 66%', hex: '#8b5cf6', hslRing: '258 90% 66%' },
  indigo:  { hsl: '239 84% 67%', hex: '#6366f1', hslRing: '239 84% 67%' },
  blue:    { hsl: '217 91% 60%', hex: '#3b82f6', hslRing: '217 91% 60%' },
  sky:     { hsl: '199 89% 48%', hex: '#0ea5e9', hslRing: '199 89% 48%' },
  teal:    { hsl: '173 80% 40%', hex: '#14b8a6', hslRing: '173 80% 40%' },
  emerald: { hsl: '160 84% 39%', hex: '#10b981', hslRing: '160 84% 39%' },
  lime:    { hsl: '84 81% 44%',  hex: '#84cc16', hslRing: '84 81% 44%' },
  amber:   { hsl: '38 92% 50%',  hex: '#f59e0b', hslRing: '38 92% 50%' },
  slate:   { hsl: '215 16% 47%', hex: '#64748b', hslRing: '215 16% 47%' },
};

export function getPrimaryColorHsl(colorName: string | undefined | null): string {
  return PRIMARY_COLORS[colorName ?? '']?.hsl ?? PRIMARY_COLORS.orange.hsl;
}

export function getPrimaryColorHex(colorName: string | undefined | null): string {
  return PRIMARY_COLORS[colorName ?? '']?.hex ?? PRIMARY_COLORS.orange.hex;
}
