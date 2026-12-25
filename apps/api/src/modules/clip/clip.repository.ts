import { asc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { clips } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { ClipEntity } from './clip.interface';
import type { CreateClipPayload, UpdateClipPayload } from './clip.validation';

export async function getClipsByProject(db: Database, projectId: string): Promise<ClipEntity[]> {
  return db
    .select()
    .from(clips)
    .where(eq(clips.projectId, projectId))
    .orderBy(asc(clips.displayOrder));
}

export async function getClipById(db: Database, id: string): Promise<ClipEntity | null> {
  const [row] = await db.select().from(clips).where(eq(clips.id, id));
  return row ?? null;
}

export async function createClip(
  db: Database,
  projectId: string,
  payload: CreateClipPayload,
): Promise<ClipEntity> {
  const now = new Date();
  const [created] = await db
    .insert(clips)
    .values({
      id: crypto.randomUUID(),
      projectId,
      sourceAssetId: payload.sourceAssetId,
      name: payload.name.trim(),
      startMs: payload.startMs,
      endMs: payload.endMs,
      displayOrder: payload.displayOrder,
      role: payload.role ?? 'Retake',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create clip.');
  return created;
}

export async function updateClip(
  db: Database,
  id: string,
  payload: UpdateClipPayload,
): Promise<ClipEntity | null> {
  const [updated] = await db
    .update(clips)
    .set({
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.startMs !== undefined ? { startMs: payload.startMs } : {}),
      ...(payload.endMs !== undefined ? { endMs: payload.endMs } : {}),
      ...(payload.displayOrder !== undefined ? { displayOrder: payload.displayOrder } : {}),
      ...(payload.role !== undefined ? { role: payload.role } : {}),
      updatedAt: new Date(),
    })
    .where(eq(clips.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteClip(db: Database, id: string): Promise<boolean> {
  const deleted = await db.delete(clips).where(eq(clips.id, id)).returning({ id: clips.id });
  return deleted.length > 0;
}
