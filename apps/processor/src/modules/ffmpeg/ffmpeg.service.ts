import type {
  AspectRatio,
  MediaProbeMetadata,
  TargetResolution,
  ThumbnailOptions,
  TranscodeOptions,
  TrimOptions,
} from '../../types/processing';
import { runCommand } from '../../utils/process-runner';
import { parseFfmpegProgressLine } from '../../utils/progress-parser';

function parseRatio(value?: string): number | null {
  if (!value || !value.includes('/')) return null;
  const [num, den] = value.split('/').map(Number);
  if (!num || !den || !Number.isFinite(num / den)) return null;
  return Number((num / den).toFixed(3));
}

function resolveDimensions(
  aspectRatio: AspectRatio,
  resolution: TargetResolution,
): { width: number; height: number } | null {
  if (aspectRatio === 'original' && resolution === 'source') return null;
  const shortSide = resolution === '1080p' ? 1080 : 720;
  if (aspectRatio === '9:16') return { width: shortSide, height: Math.round((shortSide * 16) / 9) };
  if (aspectRatio === '16:9') return { width: Math.round((shortSide * 16) / 9), height: shortSide };
  if (aspectRatio === '1:1') return { width: shortSide, height: shortSide };
  if (aspectRatio === '4:5') return { width: shortSide, height: Math.round((shortSide * 5) / 4) };
  return null;
}

export async function detectFfmpegTools(): Promise<{ ffmpeg: string; ffprobe: string }> {
  const [ffmpegRes, ffprobeRes] = await Promise.all([
    runCommand('ffmpeg', ['-version'], { timeoutMs: 5000 }),
    runCommand('ffprobe', ['-version'], { timeoutMs: 5000 }),
  ]);
  return {
    ffmpeg: ffmpegRes.stdout.split('\n')[0] ?? 'ffmpeg',
    ffprobe: ffprobeRes.stdout.split('\n')[0] ?? 'ffprobe',
  };
}

export async function probeMedia(inputPath: string): Promise<MediaProbeMetadata> {
  const { stdout } = await runCommand(
    'ffprobe',
    ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', inputPath],
    { timeoutMs: 15_000 },
  );
  const parsed = JSON.parse(stdout) as {
    format?: { duration?: string; bit_rate?: string; format_name?: string };
    streams?: Array<{
      codec_type?: string;
      codec_name?: string;
      width?: number;
      height?: number;
      r_frame_rate?: string;
      tags?: { rotate?: string };
    }>;
  };
  const streams = parsed.streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  const durationSec = Number(parsed.format?.duration ?? 0);

  return {
    durationMs: Number.isFinite(durationSec) ? Math.round(durationSec * 1000) : 0,
    width: video?.width ?? 0,
    height: video?.height ?? 0,
    videoCodec: video?.codec_name ?? null,
    audioCodec: audio?.codec_name ?? null,
    hasAudio: Boolean(audio),
    frameRate: parseRatio(video?.r_frame_rate),
    bitrate: parsed.format?.bit_rate ? Number(parsed.format.bit_rate) : null,
    formatName: parsed.format?.format_name ?? 'unknown',
    rotation: Number(video?.tags?.rotate ?? 0) || 0,
  };
}

export async function generateThumbnail(
  inputPath: string,
  outputPath: string,
  options: ThumbnailOptions,
): Promise<void> {
  const timestampSec = Math.max(0, options.timeMs / 1000).toFixed(3);
  const width = Math.min(Math.max(options.width ?? 640, 120), 1280);
  const quality = Math.min(Math.max(options.quality ?? 4, 2), 31);
  await runCommand(
    'ffmpeg',
    [
      '-y',
      '-ss',
      timestampSec,
      '-i',
      inputPath,
      '-frames:v',
      '1',
      '-vf',
      `scale=${width}:-2`,
      '-q:v',
      String(quality),
      outputPath,
    ],
    { timeoutMs: 30_000 },
  );
}

export async function trimVideo(
  inputPath: string,
  outputPath: string,
  options: TrimOptions,
): Promise<void> {
  if (options.endMs <= options.startMs || options.startMs < 0) {
    throw new Error('Invalid trim time range.');
  }
  const durationMs = options.endMs - options.startMs;
  const startSec = (options.startMs / 1000).toFixed(3);
  const durationSec = (durationMs / 1000).toFixed(3);
  const args =
    options.mode === 'copy'
      ? [
          '-y',
          '-ss',
          startSec,
          '-i',
          inputPath,
          '-t',
          durationSec,
          '-c',
          'copy',
          '-movflags',
          '+faststart',
          outputPath,
        ]
      : [
          '-y',
          '-ss',
          startSec,
          '-i',
          inputPath,
          '-t',
          durationSec,
          '-c:v',
          'libx264',
          '-preset',
          'veryfast',
          '-crf',
          '23',
          '-c:a',
          'aac',
          '-b:a',
          '128k',
          '-movflags',
          '+faststart',
          outputPath,
        ];

  await runCommand('ffmpeg', args, {
    timeoutMs: options.timeoutMs ?? 120_000,
    signal: options.signal,
    onStderrLine: options.onProgress
      ? (line) => {
          const snap = parseFfmpegProgressLine(line, durationMs);
          if (snap) options.onProgress?.(snap);
        }
      : undefined,
  });
}

export async function transcodeVideo(
  inputPath: string,
  outputPath: string,
  options: TranscodeOptions,
): Promise<void> {
  const dims = resolveDimensions(options.aspectRatio, options.resolution);
  const filters: string[] = [];
  if (dims) {
    filters.push(
      `scale=${dims.width}:${dims.height}:force_original_aspect_ratio=increase`,
      `crop=${dims.width}:${dims.height}`,
    );
  }
  const args = [
    '-y',
    '-i',
    inputPath,
    ...(filters.length ? ['-vf', filters.join(',')] : []),
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    String(options.crf ?? 23),
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outputPath,
  ];
  await runCommand('ffmpeg', args, {
    timeoutMs: options.timeoutMs ?? 180_000,
    signal: options.signal,
    onStderrLine: options.onProgress
      ? (line) => {
          const snap = parseFfmpegProgressLine(line, options.expectedDurationMs ?? 0);
          if (snap) options.onProgress?.(snap);
        }
      : undefined,
  });
}
