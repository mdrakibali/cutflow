import { Pressable } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';

import { Copy } from '@/components/ui/copy';

import type { RecentProjectProps } from '@/features/studio/types/studio';

export function RecentProject({ name, time, date, source, onPress }: RecentProjectProps) {
  return (
    <Pressable
      className="grow basis-[46%] max-w-[50%] gap-1"
      accessibilityRole="button"
      onPress={onPress}
    >
      <MediaImage className="aspect-[1.5]" source={source} duration={time} />
      <Copy className="text-ink" variant="small">
        {name}
      </Copy>
      <Copy className="text-secondary" variant="caption">
        {date}
      </Copy>
    </Pressable>
  );
}
