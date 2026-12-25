import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';

import { IconTile } from '@/components/ui/icon-tile';

import type { StudioActionProps } from '@/features/studio/types/studio';

export function StudioAction({ title, subtitle, icon, onPress }: StudioActionProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Glass className="flex-row items-center gap-3 min-h-22 p-3 mb-3">
        <IconTile icon={icon} size={56} />
        <View className="flex-1">
          <Copy variant="section">{title}</Copy>
          <Copy className="text-secondary" variant="small">
            {subtitle}
          </Copy>
        </View>
        <Icon name="chevronRight" />
      </Glass>
    </Pressable>
  );
}
