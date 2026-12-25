import type { Database } from '../../db';
import type { Bindings } from '../../types';
import { ApiError } from '../../utils/apiError';
import * as mediaRepo from '../media/media.repository';
import * as projectService from '../project/project.service';
import { DEFAULT_HIGHLIGHT_MODEL, HIGHLIGHT_PROMPT_VERSION } from './ai.constants';
import type { AiAnalysisEntity } from './ai.interface';
import * as aiRepo from './ai.repository';
import type { CreateAnalysisPayload } from './ai.validation';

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
  const asset = await mediaRepo.getMediaById(db, payload.sourceAssetId);
  if (!asset || asset.projectId !== projectId) {
    throw ApiError.badRequest('Source asset does not belong to project.');
  }
  const modelId = env?.AI_HIGHLIGHT_MODEL ?? DEFAULT_HIGHLIGHT_MODEL;
  return aiRepo.createAnalysis(db, {
    ownerId,
    projectId,
    sourceAssetId: payload.sourceAssetId,
    modelId,
    promptVersion: HIGHLIGHT_PROMPT_VERSION,
    preferencesJson: JSON.stringify(payload.preferences ?? {}),
  });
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
  ownerId: string,
  analysisId: string,
): Promise<AiAnalysisEntity> {
  const analysis = await getOwnedAnalysis(db, ownerId, analysisId);
  if (analysis.stage !== 'FAILED' && analysis.stage !== 'CANCELLED') {
    throw ApiError.conflict(`Cannot retry analysis in stage ${analysis.stage}.`);
  }
  const updated = await aiRepo.updateAnalysisStage(db, analysisId, 'PREPARING_MEDIA', null);
  if (!updated) throw ApiError.notFound('AI analysis not found.');
  return updated;
}
