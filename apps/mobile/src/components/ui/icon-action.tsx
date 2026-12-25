import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { colors } from '@/constants/design-tokens';
import type { IconActionProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function IconAction({
  icon,
  label,
  onPress,
  color = colors.text,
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
      hitSlop={5}
      onPress={onPress}
      className={classes(
        'size-9 items-center justify-center rounded-surface active:opacity-55',
        boxed && 'border border-glass-edge bg-glass shadow-glass',
        disabled && 'opacity-55',
        className,
      )}
    >
      <Icon name={icon} color={color} size={size} />
    </Pressable>
  );
}
