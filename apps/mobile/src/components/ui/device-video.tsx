import { useVideoPlayer, VideoView } from 'expo-video';
import { View } from 'react-native';

import { ABSOLUTE_FILL } from '@/constants/native-layout';
import type { DeviceVideoProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function DeviceVideo({ uri, className }: DeviceVideoProps) {
  const player = useVideoPlayer(uri);
  return (
    <View className={classes('overflow-hidden rounded-surface bg-lavender', className)}>
      <VideoView
        player={player}
        style={ABSOLUTE_FILL}
        nativeControls
        fullscreenOptions={{ enable: false }}
        contentFit="contain"
      />
    </View>
  );
}
