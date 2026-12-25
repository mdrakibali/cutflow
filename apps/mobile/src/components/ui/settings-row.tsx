import { Pressable, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Icon } from '@/components/ui/icon';
import { IconTile } from '@/components/ui/icon-tile';
import { Row } from '@/components/ui/row';
import { COLORS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { SettingsRowProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function SettingsRow({
  label,
  subtitle,
  value,
  icon,
  onPress,
  trailing,
  last = false,
  spacious = false,
  showChevron = true,
}: SettingsRowProps) {
  const contents = (
    <Row className={classes('gap-3 py-3', spacious ? 'min-h-[89px]' : 'min-h-[60px]')}>
      {icon ? <IconTile icon={icon} size={42} /> : null}
      <View className="flex-1 gap-[2px]">
        <Copy variant="label">{label}</Copy>
        {subtitle ? (
          <Copy variant="small" className="text-secondary">
            {subtitle}
          </Copy>
        ) : null}
      </View>
      {value ? (
        <Copy variant="small" className={icon ? 'min-w-[86px] text-primary' : 'text-secondary'}>
          {value}
        </Copy>
      ) : null}
      {trailing ??
        (onPress && showChevron ? (
          <Icon name="chevronRight" color={COLORS.secondary} size={18} />
        ) : null)}
    </Row>
  );
  const border = last ? undefined : 'border-b border-b-divider';
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={classes(border, 'active:opacity-55', FOCUS_OUTLINE)}
    >
      {contents}
    </Pressable>
  ) : (
    <View className={border}>{contents}</View>
  );
}
