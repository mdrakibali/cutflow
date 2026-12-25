import { View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { MediaImage } from '@/components/ui/media-image';
import type { ProjectSummaryProps } from '@/types/ui';

export function ProjectSummary({ title, subtitle, media, children }: ProjectSummaryProps) {
  return (
    <Glass className="flex-row items-center gap-3 rounded-panel p-3">
      <MediaImage source={media} className="h-[65px] w-[90px]" />
      <View className="flex-1 gap-[3px]">
        <Copy variant="section">{title}</Copy>
        <Copy variant="small" className="text-secondary">
          {subtitle}
        </Copy>
        {children ? <View className="self-start">{children}</View> : null}
      </View>
    </Glass>
  );
}
