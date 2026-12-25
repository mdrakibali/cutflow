import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as projectService from '../project/project.service';
import type { MediaAssetEntity } from './media.interface';
import * as mediaRepo from './media.repository';
import type { CreateMediaPayload, UpdateMediaPayload } from './media.validation';

export async function getMediaByProject(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<MediaAssetEntity[]> {
  await projectService.getProjectById(db, ownerId, projectId);
  return mediaRepo.getMediaByProject(db, projectId);
}

export async function createMedia(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: CreateMediaPayload,
): Promise<MediaAssetEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  return mediaRepo.createMedia(db, ownerId, projectId, payload);
}

export async function updateMedia(
  db: Database,
  ownerId: string,
  id: string,
  payload: UpdateMediaPayload,
): Promise<MediaAssetEntity> {
  const asset = await mediaRepo.getMediaById(db, id);
  if (!asset) throw ApiError.notFound('Media asset not found.');
  if (asset.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  const updated = await mediaRepo.updateMedia(db, id, payload);
  if (!updated) throw ApiError.notFound('Media asset not found.');
  return updated;
}

export async function deleteMedia(db: Database, ownerId: string, id: string): Promise<void> {
  const asset = await mediaRepo.getMediaById(db, id);
  if (!asset) throw ApiError.notFound('Media asset not found.');
  if (asset.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  await mediaRepo.deleteMedia(db, id);
}
