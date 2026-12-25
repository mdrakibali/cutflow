import type { ProgressSnapshot } from '../types/processing';

export function parseFfmpegProgressLine(
  line: string,
  expectedDurationMs: number,
): ProgressSnapshot | null {
  const timeMatch = /time=(\d{2}):(\d{2}):(\d{2}\.\d+)/.exec(line);
  if (!timeMatch) return null;

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  const seconds = Number(timeMatch[3]);
  const processedMs = Math.round((hours * 3600 + minutes * 60 + seconds) * 1000);
  const percent =
    expectedDurationMs > 0
      ? Math.min(100, Math.max(0, Math.round((processedMs / expectedDurationMs) * 100)))
      : 0;

  const speedMatch = /speed=\s*([\d.]+x)/.exec(line);
  return {
    processedMs,
    durationMs: expectedDurationMs,
    percent,
    speed: speedMatch?.[1] ?? null,
  };
}
