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

import type { RecentProjectProps } from '@/features/studio/types/studio';

export function RecentProject({
  name,
  time,
  date,
  source,
  onPress,
}: RecentProjectProps) {
  return (
    <Pressable className="grow basis-[46%] max-w-[50%] gap-1" accessibilityRole="button" onPress={onPress} >
      <MediaImage className="aspect-[1.5]"  source={source} duration={time} />
      <Copy className="text-ink" variant="small" >
        {name}
      </Copy>
      <Copy className="text-secondary" variant="caption" >
        {date}
      </Copy>
    </Pressable>
  );
}


