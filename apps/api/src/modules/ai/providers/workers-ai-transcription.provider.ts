import {
  DEFAULT_TRANSCRIPTION_MODEL,
  MAX_AUDIO_OBJECT_BYTES,
  TRANSCRIPTION_TIMEOUT_MS,
} from '../ai.constants';
import { normalizeLanguageCode } from '../ai.utils';
import { AiProviderError, classifyAiError, withTimeout } from './ai-errors';
import type { TranscriptionProvider, TranscriptSegmentInput } from './ai-provider.interface';

interface WhisperWordOutput {
  word?: string;
  start?: number;
  end?: number;
}

interface WhisperSegmentOutput {
  start?: number;
  end?: number;
  text?: string;
  avg_logprob?: number;
  no_speech_prob?: number;
  words?: WhisperWordOutput[];
}

interface WhisperOutput {
  transcription_info?: {
    language?: string;
    language_probability?: number;
    duration?: number;
  };
  text?: string;
  segments?: WhisperSegmentOutput[];
  vtt?: string;
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const slice = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
    let chunk = '';
    for (let i = 0; i < slice.length; i++) {
      chunk += String.fromCharCode(slice[i] ?? 0);
    }
    binary += chunk;
  }
  return btoa(binary);
}

function logProbToConfidence(avgLogProb: number | undefined): number | null {
  if (typeof avgLogProb !== 'number' || !Number.isFinite(avgLogProb)) return null;
  const prob = Math.exp(Math.min(0, avgLogProb));
  return Math.round(Math.min(100, Math.max(0, prob * 100)));
}

function parseVttTimestampMs(raw: string): number | null {
  const match = /^(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})$/.exec(raw.trim());
  if (!match) return null;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const millis = Number(match[4] ?? 0);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + millis;
}

export function parseVttSegments(vtt: string): TranscriptSegmentInput[] {
  const blocks = vtt.replace(/\r\n/g, '\n').split(/\n{2,}/);
  const segments: TranscriptSegmentInput[] = [];
  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const arrowIndex = lines.findIndex((line) => line.includes('-->'));
    if (arrowIndex === -1) continue;
    const timingLine = lines[arrowIndex] ?? '';
    const [rawStart = '', rawEnd = ''] = timingLine.split('-->');
    const startMs = parseVttTimestampMs(rawStart);
    const endMs = parseVttTimestampMs(rawEnd.trim().split(/\s+/)[0] ?? rawEnd);
    const text = lines
      .slice(arrowIndex + 1)
      .join(' ')
      .trim();
    if (startMs === null || endMs === null || endMs <= startMs || !text) continue;
    segments.push({ startMs, endMs, text, speaker: null, confidence: null });
  }
  return segments;
}

function normalizeWhisperSegments(output: WhisperOutput): TranscriptSegmentInput[] {
  if (Array.isArray(output.segments) && output.segments.length > 0) {
    const mapped: TranscriptSegmentInput[] = [];
    for (const seg of output.segments) {
      const text = typeof seg.text === 'string' ? seg.text.trim() : '';
      if (!text) continue;
      if (typeof seg.no_speech_prob === 'number' && seg.no_speech_prob > 0.9) continue;
      const startMs = Math.max(0, Math.round((seg.start ?? 0) * 1000));
      const endMs = Math.max(startMs + 100, Math.round((seg.end ?? 0) * 1000));
      mapped.push({
        startMs,
        endMs,
        text,
        speaker: null,
        confidence: logProbToConfidence(seg.avg_logprob),
      });
    }
    if (mapped.length > 0) return mapped;
  }

  if (typeof output.vtt === 'string' && output.vtt.trim().length > 0) {
    const vttSegments = parseVttSegments(output.vtt);
    if (vttSegments.length > 0) return vttSegments;
  }

  const fullText = typeof output.text === 'string' ? output.text.trim() : '';
  if (!fullText) return [];
  const durationMs = Math.max(1000, Math.round((output.transcription_info?.duration ?? 1) * 1000));
  return [{ startMs: 0, endMs: durationMs, text: fullText, speaker: null, confidence: null }];
}

export interface WorkersAiTranscriptionOptions {
  modelId?: string;
  timeoutMs?: number;
  maxAudioBytes?: number;
}

export function createWorkersAiTranscriptionProvider(
  ai: Ai,
  options: WorkersAiTranscriptionOptions = {},
): TranscriptionProvider {
  const modelId = options.modelId ?? DEFAULT_TRANSCRIPTION_MODEL;
  const timeoutMs = options.timeoutMs ?? TRANSCRIPTION_TIMEOUT_MS;
  const maxAudioBytes = options.maxAudioBytes ?? MAX_AUDIO_OBJECT_BYTES;

  return {
    modelId,
    async transcribe(input) {
      if (input.audioBytes.byteLength === 0) {
        throw new AiProviderError({
          code: 'AUDIO_NOT_READY',
          message: 'Extracted audio payload is empty.',
          modelId,
          retryable: false,
        });
      }
      if (input.audioBytes.byteLength > maxAudioBytes) {
        throw new AiProviderError({
          code: 'AI_PAYLOAD_TOO_LARGE',
          message: `Audio payload exceeds ${maxAudioBytes} byte limit; chunking required.`,
          modelId,
          retryable: false,
        });
      }

      const languageCode = normalizeLanguageCode(input.language);
      const audioBase64 = uint8ArrayToBase64(input.audioBytes);

      const requestPayload: Record<string, unknown> = {
        audio: audioBase64,
        task: 'transcribe',
        vad_filter: true,
        condition_on_previous_text: false,
        ...(languageCode !== 'auto' ? { language: languageCode } : {}),
      };

      let rawOutput: unknown;
      try {
        rawOutput = await withTimeout(
          ai.run(modelId as Parameters<Ai['run']>[0], requestPayload),
          timeoutMs,
          modelId,
        );
      } catch (error) {
        throw classifyAiError(error, modelId);
      }

      const parsed = (rawOutput ?? {}) as WhisperOutput;
      const segments = normalizeWhisperSegments(parsed);
      if (segments.length === 0) {
        throw new AiProviderError({
          code: 'AI_EMPTY_OUTPUT',
          message: 'Transcription returned no speech segments.',
          modelId,
          retryable: false,
        });
      }

      const detectedLanguage =
        normalizeLanguageCode(parsed.transcription_info?.language ?? languageCode) || 'auto';
      const durationMs =
        typeof parsed.transcription_info?.duration === 'number' &&
        Number.isFinite(parsed.transcription_info.duration)
          ? Math.round(parsed.transcription_info.duration * 1000)
          : (segments.at(-1)?.endMs ?? 0);

      return { language: detectedLanguage, segments, durationMs };
    },
  };
}
