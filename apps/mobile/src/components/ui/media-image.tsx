import { Image, View } from 'react-native';

import { BlurSurface } from '@/components/ui/blur-surface';
import { Copy } from '@/components/ui/copy';
import { Icon } from '@/components/ui/icon';
import type { MediaImageProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function MediaImage({ source, children, className, duration, blurTarget }: MediaImageProps) {
  const frame = classes('overflow-hidden rounded-surface bg-lavender', className);
  const content = (
    <>
      {source ? (
        <Image
          source={source}
          className="absolute! inset-0 h-full! w-full!"
          resizeMode="cover"
          accessible={false}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Icon name="film" size={24} />
        </View>
      )}
      {children}
      {duration ? (
        <View className="absolute right-[7px] bottom-[7px] ml-2 min-w-[37px] items-center rounded-pill bg-white px-[7px] py-[3px]">
          <Copy variant="caption">{duration}</Copy>
        </View>
      ) : null}
    </>
  );
  return blurTarget ? (
    <BlurSurface ref={blurTarget} className={frame}>
      {content}
    </BlurSurface>
  ) : (
    <View className={frame}>{content}</View>
  );
}
