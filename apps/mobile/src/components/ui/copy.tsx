import { Text } from 'react-native';

import { nativeTextMetrics } from '@/constants/native-layout';
import { copyVariants } from '@/constants/typography';
import type { CopyProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Copy({ variant = 'body', className, ...props }: CopyProps) {
  return (
    <Text
      {...props}
      className={classes('text-ink', copyVariants[variant], className)}
      style={nativeTextMetrics}
    />
  );
}
