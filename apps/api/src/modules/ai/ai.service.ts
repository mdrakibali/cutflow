import type { Database } from '../../db';
import type { Bindings } from '../../types';
import { ApiError } from '../../utils/apiError';
import * as mediaRepo from '../media/media.repository';
import * as projectService from '../project/project.service';
import { DEFAULT_HIGHLIGHT_MODEL, HIGHLIGHT_PROMPT_VERSION } from './ai.constants';
import type { AiAnalysisEntity } from './ai.interface';
import { enqueueAnalysisMessage } from './ai.queue';
import * as aiRepo from './ai.repository';
import type { AudioReadyCallbackPayload, CreateAnalysisPayload } from './ai.validation';

async function getOwnedAnalysis(
  db: Database,
  ownerId: string,
  analysisId: string,
): Promise<AiAnalysisEntity> {
  const analysis = await aiRepo.getAnalysisById(db, analysisId);
  if (!analysis) throw ApiError.notFound('AI analysis not found.');
  if (analysis.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  return analysis;
}

export async function createAnalysis(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  projectId: string,
  payload: CreateAnalysisPayload,
): Promise<AiAnalysisEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  if (payload.idempotencyKey) {
    const existing = await aiRepo.getAnalysisByIdempotencyKey(db, payload.idempotencyKey);
    if (existing) {
      if (existing.ownerId !== ownerId) throw ApiError.conflict('Idempotency key already used.');
      return existing;
    }
  }
  const asset = await mediaRepo.getMediaById(db, payload.sourceAssetId);
  if (!asset || asset.projectId !== projectId) {
    throw ApiError.badRequest('Source asset does not belong to project.');
  }
  const modelId = env?.AI_HIGHLIGHT_MODEL ?? DEFAULT_HIGHLIGHT_MODEL;
  const created = await aiRepo.createAnalysis(db, {
    ownerId,
    projectId,
    sourceAssetId: payload.sourceAssetId,
    modelId,
    promptVersion: HIGHLIGHT_PROMPT_VERSION,
    preferencesJson: JSON.stringify(payload.preferences ?? {}),
    idempotencyKey: payload.idempotencyKey ?? null,
    audioObjectKey: payload.audioObjectKey ?? null,
  });
  await enqueueAnalysisMessage(env?.PROCESSING_QUEUE, {
    analysisId: created.id,
    ownerId,
    projectId,
    audioObjectKey: payload.audioObjectKey,
  });
  return created;
}

export async function listAnalysesByProject(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<AiAnalysisEntity[]> {
  await projectService.getProjectById(db, ownerId, projectId);
  return aiRepo.listAnalysesByProject(db, projectId);
}

export async function getAnalysisById(
  db: Database,
  ownerId: string,
  analysisId: string,
): Promise<AiAnalysisEntity> {
  return getOwnedAnalysis(db, ownerId, analysisId);
}

export async function cancelAnalysis(
  db: Database,
  ownerId: string,
  analysisId: string,
): Promise<AiAnalysisEntity> {
  const analysis = await getOwnedAnalysis(db, ownerId, analysisId);
  if (analysis.stage === 'COMPLETED') {
    throw ApiError.conflict('Cannot cancel a completed analysis.');
  }
  const updated = await aiRepo.updateAnalysisStage(db, analysisId, 'CANCELLED');
  if (!updated) throw ApiError.notFound('AI analysis not found.');
  return updated;
}

export async function retryAnalysis(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  analysisId: string,
): Promise<AiAnalysisEntity> {
  const analysis = await getOwnedAnalysis(db, ownerId, analysisId);
  if (analysis.stage !== 'FAILED' && analysis.stage !== 'CANCELLED') {
    throw ApiError.conflict(`Cannot retry analysis in stage ${analysis.stage}.`);
  }
  const updated = await aiRepo.updateAnalysisStage(db, analysisId, 'PREPARING_MEDIA', null, {
    attemptCount: 0,
    errorCode: null,
  });
  if (!updated) throw ApiError.notFound('AI analysis not found.');
  await enqueueAnalysisMessage(env?.PROCESSING_QUEUE, {
    analysisId: updated.id,
    ownerId,
    projectId: updated.projectId,
    audioObjectKey: updated.audioObjectKey ?? undefined,
  });
  return updated;
}

export async function recordAudioReadyAndEnqueue(
  db: Database,
  env: Bindings | undefined,
  analysisId: string,
  payload: AudioReadyCallbackPayload,
): Promise<AiAnalysisEntity> {
  const analysis = await aiRepo.getAnalysisById(db, analysisId);
  if (!analysis) throw ApiError.notFound('AI analysis not found.');
  if (analysis.stage === 'CANCELLED' || analysis.stage === 'COMPLETED') {
    return analysis;
  }
  const updated = await aiRepo.updateAnalysisStage(db, analysisId, 'PREPARING_MEDIA', null, {
    audioObjectKey: payload.audioObjectKey,
    audioJobId: payload.audioJobId ?? analysis.audioJobId,
    errorCode: null,
  });
  if (!updated) throw ApiError.notFound('AI analysis not found.');
  await enqueueAnalysisMessage(env?.PROCESSING_QUEUE, {
    analysisId: updated.id,
    ownerId: updated.ownerId,
    projectId: updated.projectId,
    audioObjectKey: payload.audioObjectKey,
  });
  return updated;
}
