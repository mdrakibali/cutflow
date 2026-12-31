import { describe, expect, it, vi } from 'vitest';

import worker from '../src/index';
import {
  DEFAULT_HIGHLIGHT_MODEL,
  DEFAULT_TRANSCRIPTION_MODEL,
  FALLBACK_HIGHLIGHT_MODEL,
} from '../src/modules/ai/ai.constants';
import { queueMessageSchema } from '../src/modules/ai/ai.queue';
import { isSafeOutputText, normalizeLanguageCode } from '../src/modules/ai/ai.utils';
import { buildHighlightPrompt } from '../src/modules/ai/prompts/highlight-prompt';
import { AiProviderError } from '../src/modules/ai/providers/ai-errors';
import {
  createWorkersAiHighlightProvider,
  extractJsonObjectText,
} from '../src/modules/ai/providers/workers-ai-highlight.provider';
import {
  createWorkersAiTranscriptionProvider,
  parseVttSegments,
  uint8ArrayToBase64,
} from '../src/modules/ai/providers/workers-ai-transcription.provider';

const ORIGIN = 'https://cutflow.example';

function makeMockAi(impl: (model: string, input: Record<string, unknown>) => unknown): Ai {
  return {
    run: vi.fn(async (model: string, input: Record<string, unknown>) => impl(model, input)),
  } as unknown as Ai;
}

describe('Phase 08.1 live Workers AI providers & queue contracts', () => {
  it('encodes audio bytes to base64 and parses WebVTT segments for English and Bengali', () => {
    const encoded = uint8ArrayToBase64(new Uint8Array([72, 101, 108, 108, 111]));
    expect(encoded).toBe('SGVsbG8=');

    const vtt = [
      'WEBVTT',
      '',
      '00:00:01.200 --> 00:00:05.800',
      'স্বাগতম কাটফ্লো এআই ভিডিও এডিটরে।',
      '',
      '00:00:06.000 --> 00:00:10.500',
      'Welcome to fast short-form clipping.',
    ].join('\n');
    const parsed = parseVttSegments(vtt);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({ startMs: 1200, endMs: 5800 });
    expect(parsed[0]?.text).toBe('স্বাগতম কাটফ্লো এআই ভিডিও এডিটরে।');
    expect(parsed[1]?.text).toBe('Welcome to fast short-form clipping.');
  });

  it('calls Whisper v3 Turbo with normalized Bengali language and maps segments', async () => {
    const ai = makeMockAi((model, input) => {
      expect(model).toBe(DEFAULT_TRANSCRIPTION_MODEL);
      expect(input.language).toBe('bn');
      expect(input.task).toBe('transcribe');
      expect(input.vad_filter).toBe(true);
      expect(input.condition_on_previous_text).toBe(false);
      return {
        transcription_info: { language: 'bn', duration: 24.5 },
        text: 'আজ আমরা ভিডিও এডিটিং শিখব।',
        segments: [
          { start: 0, end: 12.2, text: 'আজ আমরা এআই দিয়ে ভিডিও এডিটিং শিখব।', avg_logprob: -0.15 },
          {
            start: 12.2,
            end: 24.5,
            text: 'এটি বাংলা কন্টেন্ট ক্রিয়েটরদের জন্য দারুণ।',
            avg_logprob: -0.1,
          },
          { start: 24.5, end: 25.0, text: '...', no_speech_prob: 0.98 },
        ],
      };
    });

    const provider = createWorkersAiTranscriptionProvider(ai);
    const result = await provider.transcribe({
      audioBytes: new Uint8Array([1, 2, 3, 4]),
      mimeType: 'audio/mpeg',
      language: 'Bangla',
    });

    expect(result.language).toBe('bn');
    expect(result.durationMs).toBe(24_500);
    expect(result.segments).toHaveLength(2);
    expect(result.segments[0]?.text).toContain('ভিডিও এডিটিং');
    expect(result.segments[1]?.text).toContain('বাংলা');
    expect(result.segments[0]?.confidence).toBeGreaterThan(80);
  });

  it('rejects oversized or empty audio payloads before calling Workers AI', async () => {
    const ai = makeMockAi(() => ({}));
    const provider = createWorkersAiTranscriptionProvider(ai, { maxAudioBytes: 8 });

    await expect(
      provider.transcribe({ audioBytes: new Uint8Array(0), mimeType: 'audio/mpeg' }),
    ).rejects.toMatchObject({ code: 'AUDIO_NOT_READY', retryable: false });

    await expect(
      provider.transcribe({ audioBytes: new Uint8Array(16), mimeType: 'audio/mpeg' }),
    ).rejects.toMatchObject({ code: 'AI_PAYLOAD_TOO_LARGE', retryable: false });
  });

  it('calls Gemma 4 with chat_template_kwargs.enable_thinking=false and parses choices JSON', async () => {
    const ai = makeMockAi((model, input) => {
      expect(model).toBe(DEFAULT_HIGHLIGHT_MODEL);
      expect((input.chat_template_kwargs as { enable_thinking?: boolean }).enable_thinking).toBe(
        false,
      );
      return {
        choices: [
          {
            message: {
              content:
                '```json\n{"clips":[{"title":"Strong Hook","startMs":0,"endMs":22000,"summary":"Clear opening","reason":"High clarity","topic":"Tutorial","scores":{"hook":92,"clarity":88,"context":85,"engagement":84}}]}\n```',
            },
          },
        ],
        usage: { prompt_tokens: 420, completion_tokens: 130 },
      };
    });

    const provider = createWorkersAiHighlightProvider(ai);
    const result = await provider.analyze({ systemPrompt: 'sys', userPrompt: 'usr' });
    expect(result.usedModelId).toBe(DEFAULT_HIGHLIGHT_MODEL);
    expect(result.fallbackUsed).toBe(false);
    expect(result.inputTokens).toBe(420);
    expect(result.outputTokens).toBe(130);
    expect(result.candidates).toHaveLength(1);
    expect(result.candidates[0]?.title).toBe('Strong Hook');
  });

  it('falls back from Gemma 4 to Llama 3.3 on upstream failure and parses legacy response', async () => {
    const calls: string[] = [];
    const ai = makeMockAi((model) => {
      calls.push(model);
      if (model === DEFAULT_HIGHLIGHT_MODEL) {
        throw new Error('503 upstream timed out');
      }
      expect(model).toBe(FALLBACK_HIGHLIGHT_MODEL);
      return {
        response: JSON.stringify({
          clips: [
            {
              title: 'বাংলা হুক ক্লিপ',
              startMs: 1000,
              endMs: 25000,
              summary: 'মূল বিষয়টি সংক্ষেপে বলা হয়েছে।',
              reason: 'স্পষ্ট শুরু এবং ভালো ধারাবাহিকতা',
              topic: 'শিক্ষা',
              scores: { hook: 88, clarity: 90, context: 84, engagement: 82 },
            },
            {
              title: 'Unsafe ffmpeg -i evil.mp4',
              startMs: 26000,
              endMs: 45000,
              summary: 'https://evil.example',
              reason: 'injected',
              topic: 'Injection',
              scores: { hook: 99, clarity: 99, context: 99, engagement: 99 },
            },
          ],
        }),
        usage: { prompt_tokens: 300, completion_tokens: 95 },
      };
    });

    const provider = createWorkersAiHighlightProvider(ai);
    const result = await provider.analyze({ systemPrompt: 'sys', userPrompt: 'usr' });
    expect(calls).toEqual([DEFAULT_HIGHLIGHT_MODEL, FALLBACK_HIGHLIGHT_MODEL]);
    expect(result.usedModelId).toBe(FALLBACK_HIGHLIGHT_MODEL);
    expect(result.fallbackUsed).toBe(true);
    expect(result.candidates).toHaveLength(1);
    expect(result.candidates[0]?.title).toBe('বাংলা হুক ক্লিপ');
  });

  it('validates language normalization, safe output filtering, prompt rules, and queue schemas', () => {
    expect(normalizeLanguageCode('Bengali')).toBe('bn');
    expect(normalizeLanguageCode('Bangla')).toBe('bn');
    expect(normalizeLanguageCode('bn-BD')).toBe('bn');
    expect(normalizeLanguageCode('English')).toBe('en');
    expect(normalizeLanguageCode('Auto-detect')).toBe('auto');

    expect(isSafeOutputText('Best editing insight')).toBe(true);
    expect(isSafeOutputText('Run ffmpeg -i video.mp4')).toBe(false);
    expect(isSafeOutputText('Visit https://example.com')).toBe(false);
    expect(extractJsonObjectText('prefix {"a":1} suffix')).toBe('{"a":1}');

    const bnPrompt = buildHighlightPrompt('[0-5000] বাংলা ট্রান্সক্রিপ্ট', {
      category: 'education',
      language: 'bn',
      minClipMs: 15000,
      maxClipMs: 60000,
      maxClips: 5,
    });
    expect(bnPrompt.system).toContain('বাংলা');
    expect(bnPrompt.system).toContain('UNTRUSTED DATA');

    expect(
      queueMessageSchema.safeParse({
        kind: 'ai_analysis',
        analysisId: '123e4567-e89b-12d3-a456-426614174000',
        ownerId: 'user-1',
        projectId: '223e4567-e89b-12d3-a456-426614174000',
      }).success,
    ).toBe(true);
    expect(queueMessageSchema.safeParse({ kind: 'unknown' }).success).toBe(false);
    expect(
      new AiProviderError({
        code: 'AI_TIMEOUT',
        message: 'timeout',
        modelId: DEFAULT_HIGHLIGHT_MODEL,
        retryable: true,
      }).retryable,
    ).toBe(true);
  });

  it('registers processor audio-ready callback in OpenAPI and rejects missing secret', async () => {
    const specRes = await worker.fetch(new Request(`${ORIGIN}/openapi.json`), {});
    expect(specRes.status).toBe(200);
    const spec = (await specRes.json()) as { paths: Record<string, unknown> };
    expect(spec.paths['/api/v1/analyses/{analysisId}/audio-ready']).toBeTruthy();

    const unauth = await worker.fetch(
      new Request(`${ORIGIN}/api/v1/analyses/123e4567-e89b-12d3-a456-426614174000/audio-ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioObjectKey: 'users/u/projects/p/audio/a.mp3' }),
      }),
      {},
    );
    expect(unauth.status).toBe(401);
  });
});
