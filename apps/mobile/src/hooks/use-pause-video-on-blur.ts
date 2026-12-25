import { useNavigation } from 'expo-router';
import type { VideoPlayer } from 'expo-video';
import { useEffect } from 'react';

export function usePauseVideoOnBlur(player: VideoPlayer) {
  const navigation = useNavigation();
  useEffect(() => navigation.addListener('blur', () => player.pause()), [navigation, player]);
}
