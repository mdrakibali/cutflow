import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as aiService from '../ai/ai.service';
import type { HighlightSuggestionEntity } from './highlight.interface';
import * as highlightRepo from './highlight.repository';
import type { UpdateHighlightPayload } from './highlight.validation';

async function getOwnedHighlight(
  db: Database,
  ownerId: string,
  highlightId: string,
): Promise<HighlightSuggestionEntity> {
  const item = await highlightRepo.getHighlightById(db, highlightId);
  if (!item) throw ApiError.notFound('Highlight suggestion not found.');
  if (item.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  return item;
}

export async function listHighlightsByAnalysis(
  db: Database,
  ownerId: string,
  analysisId: string,
): Promise<HighlightSuggestionEntity[]> {
  await aiService.getAnalysisById(db, ownerId, analysisId);
  return highlightRepo.listHighlightsByAnalysis(db, analysisId);
}

export async function updateHighlight(
  db: Database,
  ownerId: string,
  highlightId: string,
  payload: UpdateHighlightPayload,
): Promise<HighlightSuggestionEntity> {
  const existing = await getOwnedHighlight(db, ownerId, highlightId);
  const startMs = payload.startMs ?? existing.startMs;
  const endMs = payload.endMs ?? existing.endMs;
  if (endMs <= startMs) throw ApiError.badRequest('endMs must be greater than startMs.');
  const updated = await highlightRepo.updateHighlight(db, highlightId, payload);
  if (!updated) throw ApiError.notFound('Highlight suggestion not found.');
  return updated;
}

export async function acceptHighlight(
  db: Database,
  ownerId: string,
  highlightId: string,
): Promise<HighlightSuggestionEntity> {
  await getOwnedHighlight(db, ownerId, highlightId);
  const updated = await highlightRepo.setHighlightStatus(db, highlightId, 'ACCEPTED');
  if (!updated) throw ApiError.notFound('Highlight suggestion not found.');
  return updated;
}

export async function rejectHighlight(
  db: Database,
  ownerId: string,
  highlightId: string,
): Promise<HighlightSuggestionEntity> {
  await getOwnedHighlight(db, ownerId, highlightId);
  const updated = await highlightRepo.setHighlightStatus(db, highlightId, 'REJECTED');
  if (!updated) throw ApiError.notFound('Highlight suggestion not found.');
  return updated;
}
