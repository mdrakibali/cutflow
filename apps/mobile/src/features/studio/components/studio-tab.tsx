import { classes } from '@/utils/classes';

import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';

import { Copy } from '@/components/ui/copy';

import { colors } from '@/constants/design-tokens';

import type { StudioTabProps } from '@/features/studio/types/studio';

export function StudioTab({ icon, label, onPress, active = false }: StudioTabProps) {
  const color = active ? colors.primary : colors.secondary;
  return (
    <Pressable
      className="flex-1 min-h-14 items-center justify-center gap-[2px]"
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
    >
      <Icon name={icon} color={color} size={24} />
      <Copy className={classes(active ? 'text-primary' : 'text-secondary')} variant="caption">
        {label}
      </Copy>
    </Pressable>
  );
}
