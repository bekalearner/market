import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(var(--color-primary))',
          hover: 'hsl(var(--color-primary-hover))',
          light: 'hsl(var(--color-primary-light))',
        },
        dark: 'var(--color-text)',
        secondary: 'var(--color-secondary)',
        border: 'var(--color-border)',
        background: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        success: '#22C55E',
        error: '#EF4444',
      },
      container: {
        center: true,
        padding: '1rem',
        screens: { '2xl': '1280px' },
      },
    },
  },
  plugins: [typography],
};
export default config;
