import { View } from 'react-native';

import type { ChildrenProps, ClassNameProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Row({ children, className }: ChildrenProps & ClassNameProps) {
  return <View className={classes('flex-row items-center gap-2', className)}>{children}</View>;
}
