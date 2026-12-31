import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { aiAnalyses, highlightSuggestions, transcripts, transcriptSegments } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import { MAX_ANALYSIS_ATTEMPTS } from './ai.constants';
import type { AiAnalysisEntity, AnalysisStage } from './ai.interface';
import type {
  RawHighlightCandidate,
  TranscriptSegmentInput,
} from './providers/ai-provider.interface';

export async function createAnalysis(
  db: Database,
  input: {
    ownerId: string;
    projectId: string;
    sourceAssetId: string;
    modelId: string;
    promptVersion: string;
    preferencesJson: string;
    idempotencyKey?: string | null;
    audioObjectKey?: string | null;
    audioJobId?: string | null;
  },
): Promise<AiAnalysisEntity> {
  const now = new Date();
  const [created] = await db
    .insert(aiAnalyses)
    .values({
      id: crypto.randomUUID(),
      ownerId: input.ownerId,
      projectId: input.projectId,
      sourceAssetId: input.sourceAssetId,
      modelId: input.modelId,
      promptVersion: input.promptVersion,
      preferencesJson: input.preferencesJson,
      idempotencyKey: input.idempotencyKey ?? null,
      audioObjectKey: input.audioObjectKey ?? null,
      audioJobId: input.audioJobId ?? null,
      stage: 'PREPARING_MEDIA',
      attemptCount: 0,
      maxAttempts: MAX_ANALYSIS_ATTEMPTS,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create AI analysis.');
  return created;
}

export async function getAnalysisById(db: Database, id: string): Promise<AiAnalysisEntity | null> {
  const [row] = await db.select().from(aiAnalyses).where(eq(aiAnalyses.id, id));
  return row ?? null;
}

export async function getAnalysisByIdempotencyKey(
  db: Database,
  idempotencyKey: string,
): Promise<AiAnalysisEntity | null> {
  const [row] = await db
    .select()
    .from(aiAnalyses)
    .where(eq(aiAnalyses.idempotencyKey, idempotencyKey));
  return row ?? null;
}

export async function listAnalysesByProject(
  db: Database,
  projectId: string,
): Promise<AiAnalysisEntity[]> {
  return db
    .select()
    .from(aiAnalyses)
    .where(eq(aiAnalyses.projectId, projectId))
    .orderBy(desc(aiAnalyses.createdAt));
}

export async function updateAnalysisStage(
  db: Database,
  id: string,
  stage: AnalysisStage,
  errorMessage?: string | null,
  extra?: Partial<{
    transcriptId: string | null;
    audioObjectKey: string | null;
    audioJobId: string | null;
    fallbackModelId: string | null;
    attemptCount: number;
    inputTokens: number | null;
    outputTokens: number | null;
    errorCode: string | null;
  }>,
): Promise<AiAnalysisEntity | null> {
  const [updated] = await db
    .update(aiAnalyses)
    .set({
      stage,
      errorMessage: errorMessage ?? null,
      ...extra,
      updatedAt: new Date(),
    })
    .where(eq(aiAnalyses.id, id))
    .returning();
  return updated ?? null;
}

export async function saveTranscriptWithSegments(
  db: Database,
  input: {
    ownerId: string;
    projectId: string;
    sourceAssetId: string;
    language: string;
    modelId: string;
    artifactObjectKey: string | null;
    segments: readonly TranscriptSegmentInput[];
  },
): Promise<string> {
  const transcriptId = crypto.randomUUID();
  const now = new Date();
  await db.insert(transcripts).values({
    id: transcriptId,
    ownerId: input.ownerId,
    projectId: input.projectId,
    sourceAssetId: input.sourceAssetId,
    language: input.language,
    modelId: input.modelId,
    status: 'COMPLETED',
    artifactObjectKey: input.artifactObjectKey,
    createdAt: now,
    updatedAt: now,
  });

  if (input.segments.length > 0) {
    const batchSize = 50;
    for (let offset = 0; offset < input.segments.length; offset += batchSize) {
      const slice = input.segments.slice(offset, offset + batchSize);
      await db.insert(transcriptSegments).values(
        slice.map((seg, idx) => ({
          id: crypto.randomUUID(),
          transcriptId,
          startMs: seg.startMs,
          endMs: seg.endMs,
          text: seg.text,
          speaker: seg.speaker ?? null,
          confidence: seg.confidence ?? null,
          segmentOrder: offset + idx,
        })),
      );
    }
  }
  return transcriptId;
}

export async function replaceHighlightSuggestions(
  db: Database,
  input: {
    analysisId: string;
    ownerId: string;
    projectId: string;
    sourceAssetId: string;
    modelId: string;
    promptVersion: string;
    items: readonly (RawHighlightCandidate & { score: number })[];
  },
): Promise<number> {
  await db
    .delete(highlightSuggestions)
    .where(eq(highlightSuggestions.analysisId, input.analysisId));
  if (input.items.length === 0) return 0;

  const now = new Date();
  await db.insert(highlightSuggestions).values(
    input.items.map((item) => ({
      id: crypto.randomUUID(),
      analysisId: input.analysisId,
      ownerId: input.ownerId,
      projectId: input.projectId,
      sourceAssetId: input.sourceAssetId,
      title: item.title,
      summary: item.summary,
      reason: item.reason,
      topic: item.topic,
      startMs: item.startMs,
      endMs: item.endMs,
      score: item.score,
      scoreBreakdownJson: JSON.stringify(item.scores),
      modelId: input.modelId,
      promptVersion: input.promptVersion,
      status: 'SUGGESTED' as const,
      processingJobId: null,
      createdAt: now,
      updatedAt: now,
    })),
  );
  return input.items.length;
}
