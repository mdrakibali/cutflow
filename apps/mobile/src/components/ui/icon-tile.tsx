import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { COLORS } from '@/constants/design-tokens';
import { ICON_TILE_SIZES } from '@/constants/icon-tile-sizes';
import type { IconTileProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function IconTile({
  icon,
  size = 40,
  color = COLORS.primary,
  className,
  iconSize,
}: IconTileProps) {
  return (
    <View
      className={classes(
        'items-center justify-center bg-lavender',
        ICON_TILE_SIZES[size],
        className,
      )}
    >
      <Icon name={icon} size={iconSize ?? size * 0.55} color={color} />
    </View>
  );
}
