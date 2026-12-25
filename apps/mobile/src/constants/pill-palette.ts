import { COLORS } from '@/constants/design-tokens';

export const PILL_PALETTE = {
  brand: { surface: 'bg-lavender', text: 'text-primary', icon: COLORS.primary },
  neutral: { surface: 'bg-glass', text: 'text-secondary', icon: COLORS.secondary },
  success: { surface: 'bg-success-surface', text: 'text-success', icon: COLORS.success },
  error: { surface: 'bg-error-surface', text: 'text-error', icon: COLORS.error },
  dark: { surface: 'bg-dark-pill', text: 'text-white', icon: COLORS.white },
} as const;
