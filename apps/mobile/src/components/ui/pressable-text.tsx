import { Pressable } from 'react-native';

import { Copy } from '@/components/ui/copy';
import type { PressableTextProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function PressableText({ label, onPress, className }: PressableTextProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      className="active:opacity-55"
    >
      <Copy variant="label" className={classes('text-primary', className)}>
        {label}
      </Copy>
    </Pressable>
  );
}
