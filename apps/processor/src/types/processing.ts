export type AspectRatio = 'original' | '9:16' | '16:9' | '1:1' | '4:5';
export type TargetResolution = 'source' | '720p' | '1080p';
export type TrimMode = 'copy' | 'accurate';

export interface MediaProbeMetadata {
  durationMs: number;
  width: number;
  height: number;
  videoCodec: string | null;
  audioCodec: string | null;
  hasAudio: boolean;
  frameRate: number | null;
  bitrate: number | null;
  formatName: string;
  rotation: number;
}

export interface ProgressSnapshot {
  processedMs: number;
  durationMs: number;
  percent: number;
  speed: string | null;
}

export interface ThumbnailOptions {
  timeMs: number;
  width?: number;
  quality?: number;
}

export interface TrimOptions {
  startMs: number;
  endMs: number;
  mode: TrimMode;
  onProgress?: (progress: ProgressSnapshot) => void;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface TranscodeOptions {
  aspectRatio: AspectRatio;
  resolution: TargetResolution;
  crf?: number;
  expectedDurationMs?: number;
  onProgress?: (progress: ProgressSnapshot) => void;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface RunCommandOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
  onStderrLine?: (line: string) => void;
}

export interface RunCommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}
