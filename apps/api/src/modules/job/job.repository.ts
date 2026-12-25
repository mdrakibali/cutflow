import { desc, eq } from 'drizzle-orm';

import type { Database } from '../../db';
import { processingJobs } from '../../db/schema';
import { ApiError } from '../../utils/apiError';
import { MAX_JOB_ATTEMPTS } from './job.constants';
import type { ProcessingJobEntity } from './job.interface';
import type { JobStatus, JobType } from './job.utils';

export async function createJob(
  db: Database,
  input: {
    ownerId: string;
    projectId: string;
    sourceAssetId: string;
    targetClipId: string | null;
    jobType: JobType;
    configJson: string;
    idempotencyKey: string;
  },
): Promise<ProcessingJobEntity> {
  const now = new Date();
  const [created] = await db
    .insert(processingJobs)
    .values({
      id: crypto.randomUUID(),
      ...input,
      status: 'QUEUED',
      progress: 0,
      attemptCount: 0,
      maxAttempts: MAX_JOB_ATTEMPTS,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!created) throw ApiError.internalServer('Failed to create processing job.');
  return created;
}

export async function getJobById(db: Database, id: string): Promise<ProcessingJobEntity | null> {
  const [row] = await db.select().from(processingJobs).where(eq(processingJobs.id, id));
  return row ?? null;
}

export async function getJobByIdempotencyKey(
  db: Database,
  idempotencyKey: string,
): Promise<ProcessingJobEntity | null> {
  const [row] = await db
    .select()
    .from(processingJobs)
    .where(eq(processingJobs.idempotencyKey, idempotencyKey));
  return row ?? null;
}

export async function listJobsByProject(
  db: Database,
  projectId: string,
): Promise<ProcessingJobEntity[]> {
  return db
    .select()
    .from(processingJobs)
    .where(eq(processingJobs.projectId, projectId))
    .orderBy(desc(processingJobs.createdAt));
}

export async function updateJobStatus(
  db: Database,
  id: string,
  status: JobStatus,
  extra?: Partial<{
    progress: number;
    attemptCount: number;
    errorCode: string | null;
    errorMessage: string | null;
  }>,
): Promise<ProcessingJobEntity | null> {
  const [updated] = await db
    .update(processingJobs)
    .set({ status, ...extra, updatedAt: new Date() })
    .where(eq(processingJobs.id, id))
    .returning();
  return updated ?? null;
}
