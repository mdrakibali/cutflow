import { useEvent } from 'expo';
import { useVideoPlayer } from 'expo-video';

export function useTimelinePlayback(source: string | null, muted: boolean) {
  const player = useVideoPlayer(source, (instance) => {
    instance.timeUpdateEventInterval = 0.25;
    instance.muted = muted;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { currentTime } = useEvent(player, 'timeUpdate', {
    currentTime: 0,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
    bufferedPosition: 0,
  });
  return { player, isPlaying, currentTime };
}
