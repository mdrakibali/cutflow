import { Platform, View } from 'react-native';

import { FrostedBlur } from '@/components/ui/frosted-blur';
import type { GlassProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Glass({
  children,
  className,
  frosted = false,
  blurTarget,
  raised = true,
}: GlassProps) {
  return (
    <View
      className={classes(
        'rounded-card border border-glass-edge bg-glass',
        raised && 'shadow-glass',
        className,
      )}
    >
      {frosted && (Platform.OS === 'ios' || (Platform.OS === 'android' && blurTarget)) ? (
        <FrostedBlur
          blurTarget={blurTarget}
          blurMethod={blurTarget ? 'dimezisBlurViewSdk31Plus' : 'none'}
          intensity={28}
          tint="light"
          className="absolute inset-0 overflow-hidden rounded-card"
          pointerEvents="none"
        />
      ) : null}
      {children}
    </View>
  );
}
