import { runCommand } from '../../utils/process-runner';

/** Extracts mono 16kHz speech-ready audio (WAV/FLAC/M4A) using safe arg arrays. */
export async function extractSpeechAudio(
  inputPath: string,
  outputPath: string,
  options: { sampleRate?: number; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<void> {
  const sampleRate = options.sampleRate ?? 16_000;
  await runCommand(
    'ffmpeg',
    [
      '-y',
      '-i',
      inputPath,
      '-vn',
      '-ac',
      '1',
      '-ar',
      String(sampleRate),
      '-c:a',
      'libmp3lame',
      '-b:a',
      '64k',
      outputPath,
    ],
    { timeoutMs: options.timeoutMs ?? 120_000, signal: options.signal },
  );
}
