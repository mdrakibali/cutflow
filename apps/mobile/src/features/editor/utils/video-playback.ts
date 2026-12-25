import type { VideoPlayer } from 'expo-video';

export function setPlaybackMuted(player: VideoPlayer, value: boolean) {
  player.muted = value;
}
