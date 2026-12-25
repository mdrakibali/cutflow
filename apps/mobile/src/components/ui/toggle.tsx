import { Pressable, View } from 'react-native';

import type { ToggleProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Toggle({ value, onChange, label }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
      hitSlop={8}
      onPress={() => onChange(!value)}
      className={classes(
        'h-[25px] w-11 justify-center rounded-pill p-[3px]',
        value ? 'items-end bg-primary' : 'bg-muted-surface',
      )}
    >
      <View className="size-[19px] rounded-pill bg-white" />
    </Pressable>
  );
}
