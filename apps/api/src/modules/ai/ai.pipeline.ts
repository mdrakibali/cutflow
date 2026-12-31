import type { Database } from '../../db';
import type { Bindings } from '../../types';
import * as mediaRepo from '../media/media.repository';
import * as transcriptRepo from '../transcript/transcript.repository';
import { HIGHLIGHT_PROMPT_VERSION } from './ai.constants';
import {
  ensureExtractedAudioObject,
  parseAnalysisPreferences,
  persistTranscriptArtifact,
  resolvePipelineProviders,
  type PipelineDependencies,
} from './ai.media';
import * as aiRepo from './ai.repository';
import {
  chunkTranscriptSegments,
  formatTranscriptForPrompt,
  mergeTranscriptChunks,
  refineClipBoundary,
  validateAndRankCandidates,
} from './ai.utils';
import { buildHighlightPrompt } from './prompts/highlight-prompt';
import { AiProviderError, classifyAiError } from './providers/ai-errors';
import type {
  RawHighlightCandidate,
  TranscriptSegmentInput,
} from './providers/ai-provider.interface';

export type { PipelineDependencies };

export interface PipelineResult {
  analysisId: string;
  status: 'COMPLETED' | 'WAITING_FOR_AUDIO' | 'CANCELLED' | 'FAILED';
  transcriptId?: string | null;
  highlightCount?: number;
  usedModelId?: string;
  fallbackUsed?: boolean;
  audioJobId?: string | null;
}

async function isCancelled(db: Database, analysisId: string): Promise<boolean> {
  const fresh = await aiRepo.getAnalysisById(db, analysisId);
  return !fresh || fresh.stage === 'CANCELLED';
}

export async function runAiAnalysisPipeline(
  db: Database,
  env: Bindings,
  analysisId: string,
  options: { deps?: PipelineDependencies; audioObjectKey?: string } = {},
): Promise<PipelineResult> {
  const analysis = await aiRepo.getAnalysisById(db, analysisId);
  if (!analysis || analysis.stage === 'CANCELLED') {
    return { analysisId, status: 'CANCELLED' };
  }
  if (analysis.stage === 'COMPLETED') {
    return { analysisId, status: 'COMPLETED', transcriptId: analysis.transcriptId };
  }

  const nextAttempt = analysis.attemptCount + 1;
  await aiRepo.updateAnalysisStage(db, analysisId, analysis.stage, null, {
    attemptCount: nextAttempt,
    errorCode: null,
  });

  try {
    const asset = await mediaRepo.getMediaById(db, analysis.sourceAssetId);
    if (!asset) {
      throw new AiProviderError({
        code: 'AUDIO_NOT_READY',
        message: 'Source media asset not found.',
        modelId: analysis.modelId,
        retryable: false,
      });
    }

    const prefs = parseAnalysisPreferences(analysis.preferencesJson);
    const providers = resolvePipelineProviders(env, options.deps);
    let transcriptId = analysis.transcriptId;
    let segments: TranscriptSegmentInput[] = [];
    let resolvedLanguage = prefs.language;

    if (transcriptId) {
      const existingSegments = await transcriptRepo.listSegmentsByTranscript(db, transcriptId);
      segments = existingSegments.map((seg) => ({
        startMs: seg.startMs,
        endMs: seg.endMs,
        text: seg.text,
        speaker: seg.speaker,
        confidence: seg.confidence,
      }));
    }

    if (segments.length === 0) {
      const audio = await ensureExtractedAudioObject(db, env, analysis, options.audioObjectKey);
      if ('waitingJobId' in audio) {
        return { analysisId, status: 'WAITING_FOR_AUDIO', audioJobId: audio.waitingJobId };
      }
      if (await isCancelled(db, analysisId)) return { analysisId, status: 'CANCELLED' };

      await aiRepo.updateAnalysisStage(db, analysisId, 'TRANSCRIBING', null, {
        audioObjectKey: audio.audioObjectKey,
      });
      const transcribed = await providers.transcription.transcribe({
        audioBytes: audio.bytes,
        mimeType: 'audio/mpeg',
        language: prefs.language,
      });
      resolvedLanguage = transcribed.language;
      segments = transcribed.segments;

      const artifactObjectKey = await persistTranscriptArtifact(env, analysis, {
        language: resolvedLanguage,
        modelId: providers.transcription.modelId,
        segments,
      });
      transcriptId = await aiRepo.saveTranscriptWithSegments(db, {
        ownerId: analysis.ownerId,
        projectId: analysis.projectId,
        sourceAssetId: analysis.sourceAssetId,
        language: resolvedLanguage,
        modelId: providers.transcription.modelId,
        artifactObjectKey,
        segments,
      });
      await aiRepo.updateAnalysisStage(db, analysisId, 'ANALYZING', null, { transcriptId });
    } else {
      await aiRepo.updateAnalysisStage(db, analysisId, 'ANALYZING');
    }

    if (await isCancelled(db, analysisId)) return { analysisId, status: 'CANCELLED' };

    const chunks = chunkTranscriptSegments(segments);
    const mergedSegments = mergeTranscriptChunks(chunks);
    const allCandidates: RawHighlightCandidate[] = [];
    let inputTokens = 0;
    let outputTokens = 0;
    let usedModelId = providers.highlight.modelId;
    let fallbackUsed = false;

    for (const chunk of chunks) {
      if (await isCancelled(db, analysisId)) return { analysisId, status: 'CANCELLED' };
      const prompt = buildHighlightPrompt(formatTranscriptForPrompt(chunk), {
        category: prefs.category,
        language: resolvedLanguage,
        minClipMs: prefs.minClipMs,
        maxClipMs: prefs.maxClipMs,
        maxClips: prefs.maxSuggestions,
        topicFocus: prefs.topicFocus,
      });
      const result = await providers.highlight.analyze({
        systemPrompt: prompt.system,
        userPrompt: prompt.user,
      });
      allCandidates.push(...result.candidates);
      inputTokens += result.inputTokens ?? 0;
      outputTokens += result.outputTokens ?? 0;
      if (result.usedModelId) usedModelId = result.usedModelId;
      if (result.fallbackUsed) fallbackUsed = true;
    }

    await aiRepo.updateAnalysisStage(db, analysisId, 'RANKING');
    const sourceDurationMs =
      asset.durationMs > 0 ? asset.durationMs : (mergedSegments.at(-1)?.endMs ?? 0);
    const ranked = validateAndRankCandidates(
      allCandidates,
      sourceDurationMs,
      prefs.minClipMs,
      prefs.maxClipMs,
      prefs.maxSuggestions,
    );

    await aiRepo.updateAnalysisStage(db, analysisId, 'REFINING');
    const refined = ranked.map((candidate) => {
      const bounds = refineClipBoundary(
        candidate.startMs,
        candidate.endMs,
        mergedSegments,
        sourceDurationMs,
      );
      return { ...candidate, startMs: bounds.startMs, endMs: bounds.endMs };
    });

    if (await isCancelled(db, analysisId)) return { analysisId, status: 'CANCELLED' };
    await aiRepo.updateAnalysisStage(db, analysisId, 'SAVING_RESULTS');

    const highlightCount = await aiRepo.replaceHighlightSuggestions(db, {
      analysisId,
      ownerId: analysis.ownerId,
      projectId: analysis.projectId,
      sourceAssetId: analysis.sourceAssetId,
      modelId: usedModelId,
      promptVersion: HIGHLIGHT_PROMPT_VERSION,
      items: refined,
    });

    await aiRepo.updateAnalysisStage(db, analysisId, 'COMPLETED', null, {
      transcriptId,
      fallbackModelId: fallbackUsed ? usedModelId : null,
      inputTokens: inputTokens > 0 ? inputTokens : null,
      outputTokens: outputTokens > 0 ? outputTokens : null,
      errorCode: null,
    });

    return {
      analysisId,
      status: 'COMPLETED',
      transcriptId,
      highlightCount,
      usedModelId,
      fallbackUsed,
    };
  } catch (error) {
    const classified = classifyAiError(error, analysis.modelId);
    const exhausted = !classified.retryable || nextAttempt >= analysis.maxAttempts;
    await aiRepo.updateAnalysisStage(
      db,
      analysisId,
      exhausted ? 'FAILED' : analysis.stage,
      classified.message,
      { errorCode: classified.code },
    );
    if (!exhausted) throw classified;
    return { analysisId, status: 'FAILED' };
  }
}
