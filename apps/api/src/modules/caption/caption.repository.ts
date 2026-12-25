import { asc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { captions } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { CaptionEntity } from './caption.interface';
import type { CreateCaptionPayload, UpdateCaptionPayload } from './caption.validation';

export async function getCaptionsByProject(
  db: Database,
  projectId: string,
): Promise<CaptionEntity[]> {
  return db
    .select()
    .from(captions)
    .where(eq(captions.projectId, projectId))
    .orderBy(asc(captions.displayOrder));
}

export async function getCaptionById(db: Database, id: string): Promise<CaptionEntity | null> {
  const [row] = await db.select().from(captions).where(eq(captions.id, id));
  return row ?? null;
}

export async function createCaption(
  db: Database,
  projectId: string,
  payload: CreateCaptionPayload,
): Promise<CaptionEntity> {
  const [created] = await db
    .insert(captions)
    .values({
      id: crypto.randomUUID(),
      projectId,
      clipId: payload.clipId ?? null,
      text: payload.text,
      startMs: payload.startMs,
      endMs: payload.endMs,
      style: payload.style ?? 'Clean',
      displayOrder: payload.displayOrder,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create caption.');
  return created;
}

export async function updateCaption(
  db: Database,
  id: string,
  payload: UpdateCaptionPayload,
): Promise<CaptionEntity | null> {
  const [updated] = await db
    .update(captions)
    .set({
      ...(payload.text !== undefined ? { text: payload.text } : {}),
      ...(payload.startMs !== undefined ? { startMs: payload.startMs } : {}),
      ...(payload.endMs !== undefined ? { endMs: payload.endMs } : {}),
      ...(payload.style !== undefined ? { style: payload.style } : {}),
      ...(payload.displayOrder !== undefined ? { displayOrder: payload.displayOrder } : {}),
    })
    .where(eq(captions.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteCaption(db: Database, id: string): Promise<boolean> {
  const deleted = await db
    .delete(captions)
    .where(eq(captions.id, id))
    .returning({ id: captions.id });
  return deleted.length > 0;
}
