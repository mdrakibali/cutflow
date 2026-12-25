import { Pressable } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { PressableTextProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function PressableText({ label, onPress, className }: PressableTextProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      className={classes('active:opacity-55', FOCUS_OUTLINE)}
    >
      <Copy variant="label" className={classes('text-primary', className)}>
        {label}
      </Copy>
    </Pressable>
  );
}
