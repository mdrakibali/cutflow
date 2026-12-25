import { Pressable, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Gradient } from '@/components/ui/gradient';
import { Icon } from '@/components/ui/icon';
import { COLORS, GRADIENTS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { ActionProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Action({
  label,
  onPress,
  icon,
  iconSize = 17,
  kind = 'primary',
  disabled = false,
  className,
}: ActionProps) {
  const primary = kind === 'primary';
  const destructive = kind === 'destructive';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={3}
      onPress={onPress}
      className={classes(
        'min-h-[54px] flex-row items-center justify-center gap-2 rounded-control px-4 py-3 active:opacity-55',
        primary && 'bg-primary',
        kind === 'secondary' && 'border border-outline bg-glass',
        destructive && 'border border-error-edge bg-error-surface',
        disabled && 'opacity-55',
        FOCUS_OUTLINE,
        className,
      )}
    >
      {primary ? (
        <Gradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="absolute inset-0 rounded-control"
        />
      ) : null}
      {icon ? (
        <View className="relative z-1">
          <Icon
            name={icon}
            size={iconSize}
            color={primary ? COLORS.white : destructive ? COLORS.error : COLORS.primary}
          />
        </View>
      ) : null}
      <Copy
        variant="button"
        className={classes(
          'relative z-1 shrink text-center',
          primary ? 'text-white' : destructive ? 'text-error' : 'text-primary',
        )}
      >
        {label}
      </Copy>
    </Pressable>
  );
}
