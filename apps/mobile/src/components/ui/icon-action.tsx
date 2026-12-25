import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { COLORS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { IconActionProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function IconAction({
  icon,
  label,
  onPress,
  color = COLORS.text,
  boxed = true,
  size = 18,
  className,
  disabled = false,
}: IconActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={onPress}
      className={classes(
        'size-9 items-center justify-center rounded-surface active:opacity-55',
        boxed && 'border border-outline bg-glass',
        disabled && 'opacity-55',
        FOCUS_OUTLINE,
        className,
      )}
    >
      <Icon name={icon} color={color} size={size} />
    </Pressable>
  );
}
