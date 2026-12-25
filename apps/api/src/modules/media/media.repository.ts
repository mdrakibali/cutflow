import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { mediaAssets } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { MediaAssetEntity } from './media.interface';
import type { CreateMediaPayload, UpdateMediaPayload } from './media.validation';

export async function getMediaByProject(
  db: Database,
  projectId: string,
): Promise<MediaAssetEntity[]> {
  return db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.projectId, projectId))
    .orderBy(desc(mediaAssets.createdAt));
}

export async function getMediaById(db: Database, id: string): Promise<MediaAssetEntity | null> {
  const [row] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id));
  return row ?? null;
}

export async function createMedia(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: CreateMediaPayload,
): Promise<MediaAssetEntity> {
  const [created] = await db
    .insert(mediaAssets)
    .values({
      id: crypto.randomUUID(),
      ownerId,
      projectId,
      originalFilename: payload.originalFilename.trim(),
      mimeType: payload.mimeType,
      fileSize: payload.fileSize,
      durationMs: payload.durationMs,
      width: payload.width ?? null,
      height: payload.height ?? null,
      storageRef: payload.storageRef ?? null,
      status: payload.storageRef ? 'ready' : 'pending_upload',
      createdAt: new Date(),
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create media metadata.');
  return created;
}

export async function updateMedia(
  db: Database,
  id: string,
  payload: UpdateMediaPayload,
): Promise<MediaAssetEntity | null> {
  const [updated] = await db
    .update(mediaAssets)
    .set({
      ...(payload.originalFilename !== undefined
        ? { originalFilename: payload.originalFilename.trim() }
        : {}),
      ...(payload.storageRef !== undefined ? { storageRef: payload.storageRef } : {}),
      ...(payload.status !== undefined ? { status: payload.status } : {}),
    })
    .where(eq(mediaAssets.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteMedia(db: Database, id: string): Promise<boolean> {
  const deleted = await db
    .delete(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .returning({ id: mediaAssets.id });
  return deleted.length > 0;
}
