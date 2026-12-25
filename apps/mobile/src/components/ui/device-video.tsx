import { useVideoPlayer, VideoView } from 'expo-video';
import { View } from 'react-native';

import { ABSOLUTE_FILL } from '@/constants/native-layout';
import { usePauseVideoOnBlur } from '@/hooks/use-pause-video-on-blur';
import type { DeviceVideoProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function DeviceVideo({ uri, className }: DeviceVideoProps) {
  const player = useVideoPlayer(uri);
  usePauseVideoOnBlur(player);
  return (
    <View className={classes('overflow-hidden rounded-surface bg-lavender', className)}>
      <VideoView
        player={player}
        style={ABSOLUTE_FILL}
        nativeControls
        fullscreenOptions={{ enable: true }}
        contentFit="contain"
      />
    </View>
  );
}
