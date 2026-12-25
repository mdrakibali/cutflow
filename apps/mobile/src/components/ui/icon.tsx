import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/design-tokens';
import { iconPaths } from '@/constants/icon-paths';
import type { IconProps } from '@/types/ui';

export function Icon({
  name,
  size = 20,
  color = colors.primary,
  solid = false,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path
        d={iconPaths[name]}
        fill={solid ? color : 'none'}
        stroke={color}
        strokeWidth={name === 'more' ? 3 : 1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
