import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as mediaRepo from '../media/media.repository';
import * as projectService from '../project/project.service';
import type { ClipEntity } from './clip.interface';
import * as clipRepo from './clip.repository';
import type { CreateClipPayload, UpdateClipPayload } from './clip.validation';

export async function getClipsByProject(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<ClipEntity[]> {
  await projectService.getProjectById(db, ownerId, projectId);
  return clipRepo.getClipsByProject(db, projectId);
}

export async function createClip(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: CreateClipPayload,
): Promise<ClipEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  const asset = await mediaRepo.getMediaById(db, payload.sourceAssetId);
  if (!asset || asset.projectId !== projectId) {
    throw ApiError.badRequest('Source asset does not belong to project.');
  }
  return clipRepo.createClip(db, projectId, payload);
}

export async function updateClip(
  db: Database,
  ownerId: string,
  id: string,
  payload: UpdateClipPayload,
): Promise<ClipEntity> {
  const existing = await clipRepo.getClipById(db, id);
  if (!existing) throw ApiError.notFound('Clip not found.');
  await projectService.getProjectById(db, ownerId, existing.projectId);
  const startMs = payload.startMs ?? existing.startMs;
  const endMs = payload.endMs ?? existing.endMs;
  if (endMs <= startMs) throw ApiError.badRequest('endMs must be greater than startMs.');
  const updated = await clipRepo.updateClip(db, id, payload);
  if (!updated) throw ApiError.notFound('Clip not found.');
  return updated;
}

export async function deleteClip(db: Database, ownerId: string, id: string): Promise<void> {
  const existing = await clipRepo.getClipById(db, id);
  if (!existing) throw ApiError.notFound('Clip not found.');
  await projectService.getProjectById(db, ownerId, existing.projectId);
  await clipRepo.deleteClip(db, id);
}
