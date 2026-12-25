import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as projectService from '../project/project.service';
import type { CaptionEntity } from './caption.interface';
import * as captionRepo from './caption.repository';
import type { CreateCaptionPayload, UpdateCaptionPayload } from './caption.validation';

export async function getCaptionsByProject(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<CaptionEntity[]> {
  await projectService.getProjectById(db, ownerId, projectId);
  return captionRepo.getCaptionsByProject(db, projectId);
}

export async function createCaption(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: CreateCaptionPayload,
): Promise<CaptionEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  return captionRepo.createCaption(db, projectId, payload);
}

export async function updateCaption(
  db: Database,
  ownerId: string,
  id: string,
  payload: UpdateCaptionPayload,
): Promise<CaptionEntity> {
  const existing = await captionRepo.getCaptionById(db, id);
  if (!existing) throw ApiError.notFound('Caption not found.');
  await projectService.getProjectById(db, ownerId, existing.projectId);
  const startMs = payload.startMs ?? existing.startMs;
  const endMs = payload.endMs ?? existing.endMs;
  if (endMs <= startMs) throw ApiError.badRequest('endMs must be greater than startMs.');
  const updated = await captionRepo.updateCaption(db, id, payload);
  if (!updated) throw ApiError.notFound('Caption not found.');
  return updated;
}

export async function deleteCaption(db: Database, ownerId: string, id: string): Promise<void> {
  const existing = await captionRepo.getCaptionById(db, id);
  if (!existing) throw ApiError.notFound('Caption not found.');
  await projectService.getProjectById(db, ownerId, existing.projectId);
  await captionRepo.deleteCaption(db, id);
}
