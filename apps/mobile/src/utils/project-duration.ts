import type { Clip } from '@/types/project';

export function durationLabel(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function projectDuration(clips: readonly Clip[]) {
  return clips.reduce((total, clip) => total + clip.duration, 0);
}
