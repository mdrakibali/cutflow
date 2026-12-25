import { BlurTargetView } from 'expo-blur';
import { useVideoPlayer, VideoView } from 'expo-video';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

import { colors, radius, space } from '@/config/design-tokens';

import { Icon } from './icon';
import { Copy } from './primitives';

export function MediaImage({
  source,
  children,
  style,
  duration,
  blurTarget,
}: {
  source?: ImageSourcePropType;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  duration?: string;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
}) {
  const Surface = blurTarget ? BlurTargetView : View;
  return (
    <Surface ref={blurTarget} style={[styles.media, style]}>
      {source ? (
        <Image source={source} style={styles.image} resizeMode="cover" accessible={false} />
      ) : (
        <View style={styles.placeholder}>
          <Icon name="film" size={24} />
        </View>
      )}
      {children}
      {duration ? (
        <View style={styles.duration}>
          <Copy variant="caption">{duration}</Copy>
        </View>
      ) : null}
    </Surface>
  );
}

export function DeviceVideo({ uri, style }: { uri: string; style?: StyleProp<ViewStyle> }) {
  const player = useVideoPlayer(uri);
  return (
    <View style={[styles.media, style]}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        nativeControls
        fullscreenOptions={{ enable: false }}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  media: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.lavender },
  image: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  duration: {
    position: 'absolute',
    right: 7,
    bottom: 7,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    minWidth: 37,
    alignItems: 'center',
    marginLeft: space.sm,
  },
});
