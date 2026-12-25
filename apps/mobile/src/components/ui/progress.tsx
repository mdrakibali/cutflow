import { View } from 'react-native';

import { Gradient } from '@/components/ui/gradient';
import { gradients } from '@/constants/design-tokens';
import type { ProgressProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Progress({ value, height = 6, className }: ProgressProps) {
  const percent = Math.max(0, Math.min(value, 100));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ now: percent, min: 0, max: 100 }}
      className={classes(
        'overflow-hidden rounded-pill bg-divider',
        height === 7 ? 'h-[7px]' : 'h-[6px]',
        className,
      )}
    >
      <Gradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="h-full rounded-pill"
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
