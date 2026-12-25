import type { Caption } from '@/types/project';

export function formatTimestamp(milliseconds: number) {
  const safe = Number.isFinite(milliseconds) && milliseconds > 0 ? Math.floor(milliseconds) : 0;
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function parseTimestamp(value: string): number | undefined {
  const match = /^\s*(\d{1,3}):([0-5]\d)\s*$/.exec(value);
  if (!match) return undefined;
  const minutes = Number(match[1]);
  const seconds = Number(match[2]);
  return (minutes * 60 + seconds) * 1000;
}

export function captionStartMs(caption: Caption) {
  if (typeof caption.startMs === 'number' && Number.isFinite(caption.startMs)) {
    return Math.max(0, caption.startMs);
  }
  return parseTimestamp(caption.timestamp) ?? 0;
}

export function sortCaptions(captions: readonly Caption[]) {
  return [...captions].sort((a, b) => captionStartMs(a) - captionStartMs(b));
}

export function createEmptyCaption(existing: readonly Caption[], now = Date.now()): Caption {
  const lastMs = existing.reduce((max, item) => Math.max(max, captionStartMs(item)), -3000);
  const startMs = Math.max(0, lastMs + 3000);
  return {
    id: `caption-${now}-${existing.length}`,
    timestamp: formatTimestamp(startMs),
    startMs,
    endMs: startMs + 3000,
    text: '',
  };
}

export function deleteCaptionById(captions: readonly Caption[], id: string) {
  return captions.filter((item) => item.id !== id);
}
