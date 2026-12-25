import { asc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { uploadParts, uploadSessions } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import type { UploadPartEntity, UploadSessionEntity } from './upload.interface';
import type { UploadMode, UploadStatus } from './upload.utils';

export async function createUploadSession(
  db: Database,
  input: {
    id: string;
    ownerId: string;
    projectId: string;
    assetId: string;
    objectKey: string;
    uploadMode: UploadMode;
    multipartUploadId: string | null;
    originalFilename: string;
    mimeType: string;
    expectedFileSize: number;
    partSize: number;
    expiresAt: Date;
  },
): Promise<UploadSessionEntity> {
  const now = new Date();
  const [created] = await db
    .insert(uploadSessions)
    .values({ ...input, status: 'PENDING', createdAt: now, updatedAt: now })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create upload session.');
  return created;
}

export async function getUploadSessionById(
  db: Database,
  id: string,
): Promise<UploadSessionEntity | null> {
  const [row] = await db.select().from(uploadSessions).where(eq(uploadSessions.id, id));
  return row ?? null;
}

export async function updateUploadStatus(
  db: Database,
  id: string,
  status: UploadStatus,
): Promise<UploadSessionEntity | null> {
  const [updated] = await db
    .update(uploadSessions)
    .set({ status, updatedAt: new Date() })
    .where(eq(uploadSessions.id, id))
    .returning();
  return updated ?? null;
}

export async function listPartsBySession(
  db: Database,
  uploadSessionId: string,
): Promise<UploadPartEntity[]> {
  return db
    .select()
    .from(uploadParts)
    .where(eq(uploadParts.uploadSessionId, uploadSessionId))
    .orderBy(asc(uploadParts.partNumber));
}

export async function upsertUploadedPart(
  db: Database,
  uploadSessionId: string,
  partNumber: number,
  etag: string,
  sizeBytes: number,
): Promise<void> {
  await db
    .insert(uploadParts)
    .values({
      id: crypto.randomUUID(),
      uploadSessionId,
      partNumber,
      etag,
      sizeBytes,
      createdAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [uploadParts.uploadSessionId, uploadParts.partNumber],
      set: { etag, sizeBytes },
    });
}
