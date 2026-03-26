import { ThemeMode } from '@/src/types';

export type AppPalette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryText: string;
  success: string;
  warning: string;
  danger: string;
  chipDarkA: string;
  chipDarkB: string;
  chipHoverA: string;
  chipHoverB: string;
  chipActiveA: string;
  chipActiveB: string;
};

export const palettes: Record<ThemeMode, AppPalette> = {
  contrast: {
    bg: '#122032',
    surface: '#1c3148',
    surfaceAlt: '#263f59',
    text: '#e9f0f8',
    muted: '#9fb1c6',
    border: '#38506a',
    primary: '#4e8ec9',
    primaryText: '#f2f8ff',
    success: '#16a34a',
    warning: '#f59e0b',
    danger: '#ef4444',
    chipDarkA: '#374151',
    chipDarkB: '#111827',
    chipHoverA: '#dc2626',
    chipHoverB: '#f97316',
    chipActiveA: '#16a34a',
    chipActiveB: '#facc15',
  },
  dark: {
    bg: '#0b1220',
    surface: '#111827',
    surfaceAlt: '#1f2937',
    text: '#e5e7eb',
    muted: '#94a3b8',
    border: '#334155',
    primary: '#2563eb',
    primaryText: '#eff6ff',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#f43f5e',
    chipDarkA: '#334155',
    chipDarkB: '#0f172a',
    chipHoverA: '#dc2626',
    chipHoverB: '#f97316',
    chipActiveA: '#16a34a',
    chipActiveB: '#facc15',
  },
  colorful: {
    bg: '#05111f',
    surface: '#0a2036',
    surfaceAlt: '#133456',
    text: '#ecfeff',
    muted: '#b8d9e6',
    border: '#1e4f7a',
    primary: '#06b6d4',
    primaryText: '#03202a',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#fb7185',
    chipDarkA: '#334155',
    chipDarkB: '#111827',
    chipHoverA: '#dc2626',
    chipHoverB: '#f97316',
    chipActiveA: '#16a34a',
    chipActiveB: '#facc15',
  },
};
