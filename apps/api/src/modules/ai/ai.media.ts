import type { Database } from '../../db';
import type { Bindings } from '../../types';
import * as jobRepo from '../job/job.repository';
import {
  DEFAULT_HIGHLIGHT_MODEL,
  DEFAULT_MAX_CLIP_MS,
  DEFAULT_MAX_SUGGESTIONS,
  DEFAULT_MIN_CLIP_MS,
  DEFAULT_TRANSCRIPTION_MODEL,
  FALLBACK_HIGHLIGHT_MODEL,
  MAX_AUDIO_OBJECT_BYTES,
  SECONDARY_FALLBACK_HIGHLIGHT_MODEL,
} from './ai.constants';
import type { AiAnalysisEntity, AnalysisPreferences } from './ai.interface';
import * as aiRepo from './ai.repository';
import {
  buildAudioArtifactKey,
  buildTranscriptArtifactKey,
  normalizeLanguageCode,
} from './ai.utils';
import { AiProviderError } from './providers/ai-errors';
import type {
  HighlightProvider,
  TranscriptionProvider,
  TranscriptSegmentInput,
} from './providers/ai-provider.interface';
import { createWorkersAiHighlightProvider } from './providers/workers-ai-highlight.provider';
import { createWorkersAiTranscriptionProvider } from './providers/workers-ai-transcription.provider';

export interface PipelineDependencies {
  transcriptionProvider?: TranscriptionProvider;
  highlightProvider?: HighlightProvider;
}

export function parseAnalysisPreferences(raw: string): AnalysisPreferences {
  try {
    const parsed = JSON.parse(raw) as Partial<AnalysisPreferences>;
    return {
      minClipMs: parsed.minClipMs ?? DEFAULT_MIN_CLIP_MS,
      maxClipMs: parsed.maxClipMs ?? DEFAULT_MAX_CLIP_MS,
      maxSuggestions: parsed.maxSuggestions ?? DEFAULT_MAX_SUGGESTIONS,
      aspectRatio: parsed.aspectRatio ?? '9:16',
      language: normalizeLanguageCode(parsed.language),
      category: parsed.category ?? 'talking_head',
      topicFocus: parsed.topicFocus,
    };
  } catch {
    return {
      minClipMs: DEFAULT_MIN_CLIP_MS,
      maxClipMs: DEFAULT_MAX_CLIP_MS,
      maxSuggestions: DEFAULT_MAX_SUGGESTIONS,
      aspectRatio: '9:16',
      language: 'auto',
      category: 'talking_head',
    };
  }
}

export function resolvePipelineProviders(env: Bindings, deps?: PipelineDependencies) {
  if (deps?.transcriptionProvider && deps?.highlightProvider) {
    return { transcription: deps.transcriptionProvider, highlight: deps.highlightProvider };
  }
  if (!env.AI) {
    throw new AiProviderError({
      code: 'AI_BINDING_MISSING',
      message: 'Cloudflare Workers AI binding (AI) is not configured.',
      modelId: env.AI_HIGHLIGHT_MODEL ?? DEFAULT_HIGHLIGHT_MODEL,
      retryable: false,
    });
  }
  return {
    transcription:
      deps?.transcriptionProvider ??
      createWorkersAiTranscriptionProvider(env.AI, {
        modelId: env.AI_TRANSCRIPTION_MODEL ?? DEFAULT_TRANSCRIPTION_MODEL,
      }),
    highlight:
      deps?.highlightProvider ??
      createWorkersAiHighlightProvider(env.AI, {
        primaryModelId: env.AI_HIGHLIGHT_MODEL ?? DEFAULT_HIGHLIGHT_MODEL,
        fallbackModelId: env.AI_FALLBACK_HIGHLIGHT_MODEL ?? FALLBACK_HIGHLIGHT_MODEL,
        secondaryFallbackModelId:
          env.AI_SECONDARY_FALLBACK_MODEL ?? SECONDARY_FALLBACK_HIGHLIGHT_MODEL,
      }),
  };
}

export async function ensureExtractedAudioObject(
  db: Database,
  env: Bindings,
  analysis: AiAnalysisEntity,
  audioObjectKeyOverride?: string,
): Promise<{ bytes: Uint8Array; audioObjectKey: string } | { waitingJobId: string }> {
  const audioKey =
    audioObjectKeyOverride ??
    analysis.audioObjectKey ??
    buildAudioArtifactKey(analysis.ownerId, analysis.projectId, analysis.sourceAssetId);

  if (!env.R2_BUCKET) {
    throw new AiProviderError({
      code: 'AUDIO_NOT_READY',
      message: 'R2 storage binding (R2_BUCKET) is not configured.',
      modelId: analysis.modelId,
      retryable: false,
    });
  }

  const head = await env.R2_BUCKET.head(audioKey);
  if (!head) {
    const idempotencyKey = `extract-audio:${analysis.sourceAssetId}`;
    const existing = await jobRepo.getJobByIdempotencyKey(db, idempotencyKey);
    const job =
      existing ??
      (await jobRepo.createJob(db, {
        ownerId: analysis.ownerId,
        projectId: analysis.projectId,
        sourceAssetId: analysis.sourceAssetId,
        targetClipId: null,
        jobType: 'extract_audio',
        configJson: JSON.stringify({
          analysisId: analysis.id,
          outputObjectKey: audioKey,
          sampleRate: 16_000,
          channels: 1,
          codec: 'libmp3lame',
        }),
        idempotencyKey,
      }));
    await aiRepo.updateAnalysisStage(db, analysis.id, 'PREPARING_MEDIA', null, {
      audioObjectKey: audioKey,
      audioJobId: job.id,
    });
    if (env.PROCESSING_QUEUE && !existing) {
      await env.PROCESSING_QUEUE.send({
        kind: 'processing_job',
        jobId: job.id,
        ownerId: analysis.ownerId,
        projectId: analysis.projectId,
        jobType: 'extract_audio',
      });
    }
    return { waitingJobId: job.id };
  }

  if (head.size > MAX_AUDIO_OBJECT_BYTES) {
    throw new AiProviderError({
      code: 'AI_PAYLOAD_TOO_LARGE',
      message: `Extracted audio (${head.size} bytes) exceeds Worker limit.`,
      modelId: analysis.modelId,
      retryable: false,
    });
  }

  const obj = await env.R2_BUCKET.get(audioKey);
  if (!obj) {
    throw new AiProviderError({
      code: 'AUDIO_NOT_READY',
      message: 'Extracted audio object disappeared before read.',
      modelId: analysis.modelId,
      retryable: true,
    });
  }
  return { bytes: new Uint8Array(await obj.arrayBuffer()), audioObjectKey: audioKey };
}

export async function persistTranscriptArtifact(
  env: Bindings,
  analysis: AiAnalysisEntity,
  payload: {
    language: string;
    modelId: string;
    segments: readonly TranscriptSegmentInput[];
  },
): Promise<string | null> {
  if (!env.R2_BUCKET) return null;
  const key = buildTranscriptArtifactKey(analysis.ownerId, analysis.projectId, analysis.id);
  await env.R2_BUCKET.put(key, JSON.stringify(payload), {
    httpMetadata: { contentType: 'application/json' },
  });
  return key;
}
