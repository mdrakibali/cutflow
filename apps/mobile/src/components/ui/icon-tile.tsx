import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { colors } from '@/constants/design-tokens';
import type { IconTileProps } from '@/types/ui';

export function IconTile({
  icon,
  size = 40,
  color = colors.primary,
  background = colors.lavender,
  iconSize,
}: IconTileProps) {
  return (
    <View
      className="items-center justify-center"
      style={{ width: size, height: size, backgroundColor: background, borderRadius: size * 0.27 }}
    >
      <Icon name={icon} size={iconSize ?? size * 0.55} color={color} />
    </View>
  );
}
