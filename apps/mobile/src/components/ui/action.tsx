import { Pressable, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Gradient } from '@/components/ui/gradient';
import { Icon } from '@/components/ui/icon';
import { colors, gradients } from '@/constants/design-tokens';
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={classes(
        'min-h-[54px] flex-row items-center justify-center gap-2 rounded-control px-4 py-3 active:opacity-55',
        primary && 'bg-primary shadow-primary',
        kind === 'secondary' && 'border border-glass-edge bg-glass shadow-glass',
        disabled && 'opacity-55',
        className,
      )}
    >
      {primary ? (
        <Gradient
          colors={gradients.primary}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="absolute inset-0 rounded-control"
        />
      ) : null}
      {icon ? (
        <View className="relative z-1">
          <Icon name={icon} size={iconSize} color={primary ? colors.white : colors.primary} />
        </View>
      ) : null}
      <Copy
        variant="button"
        className={classes(
          'relative z-1 shrink text-center',
          primary ? 'text-white' : 'text-primary',
        )}
      >
        {label}
      </Copy>
    </Pressable>
  );
}
