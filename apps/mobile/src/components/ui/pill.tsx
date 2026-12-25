import { Pressable, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Icon } from '@/components/ui/icon';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import { PILL_PALETTE } from '@/constants/pill-palette';
import type { PillProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Pill({ label, mood = 'brand', active, onPress, icon, className }: PillProps) {
  const palette = PILL_PALETTE[mood];
  const content = (
    <>
      {icon ? <Icon name={icon} size={12} color={palette.icon} /> : null}
      <Copy variant="caption" className={classes('font-label text-[11px]', palette.text)}>
        {label}
      </Copy>
    </>
  );
  const container = classes(
    'min-h-[26px] flex-row items-center justify-center gap-1 rounded-pill px-[9px] py-1',
    palette.surface,
    active === true && 'border border-primary',
    className,
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={classes(container, 'active:opacity-55', FOCUS_OUTLINE)}
    >
      {content}
    </Pressable>
  ) : (
    <View className={container}>{content}</View>
  );
}
