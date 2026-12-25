import { classes } from '@/utils/classes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/types/ui';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { IconTile } from '@/components/ui/icon-tile';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { Wordmark } from '@/components/ui/wordmark';
import { designAssets } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { referenceProject } from '@/data/reference-project';
import { colors, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

import type { StudioTabProps } from '@/features/studio/types/studio';

export function StudioTab({
  icon,
  label,
  onPress,
  active = false,
}: StudioTabProps) {
  const color = active ? colors.primary : colors.secondary;
  return (
    <Pressable className="flex-1 min-h-14 items-center justify-center gap-[2px]"
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      
    >
      <Icon name={icon} color={color} size={24} />
      <Copy className={classes(active ? 'text-primary' : 'text-secondary')} variant="caption" >
        {label}
      </Copy>
    </Pressable>
  );
}

