import { colors } from '@/constants/design-tokens';

export const pillPalette = {
  brand: { surface: 'bg-lavender', text: 'text-primary', icon: colors.primary },
  neutral: { surface: 'bg-glass', text: 'text-secondary', icon: colors.secondary },
  success: { surface: 'bg-success-surface', text: 'text-success', icon: colors.success },
  error: { surface: 'bg-error-surface', text: 'text-error', icon: colors.error },
  dark: { surface: 'bg-dark-pill', text: 'text-white', icon: colors.white },
} as const;
