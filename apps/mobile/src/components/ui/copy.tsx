import { Text } from 'react-native';

import { NATIVE_TEXT_METRICS } from '@/constants/native-layout';
import { COPY_VARIANTS } from '@/constants/typography';
import type { CopyProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Copy({ variant = 'body', className, ...props }: CopyProps) {
  return (
    <Text
      {...props}
      className={classes('text-ink', COPY_VARIANTS[variant], className)}
      style={NATIVE_TEXT_METRICS}
    />
  );
}
