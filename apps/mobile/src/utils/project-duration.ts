import type { Clip } from '@/types/project';

export function effectiveClipDuration(clip: Clip) {
  if (typeof clip.trimStart === 'number' && typeof clip.trimEnd === 'number') {
    return Math.max(0, clip.trimEnd - clip.trimStart);
  }
  return Math.max(0, clip.duration);
}

export function durationLabel(milliseconds: number) {
  const safe = Number.isFinite(milliseconds) && milliseconds > 0 ? milliseconds : 0;
  const seconds = Math.floor(safe / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function projectDuration(clips: readonly Clip[]) {
  return clips.reduce((total, clip) => total + effectiveClipDuration(clip), 0);
}
