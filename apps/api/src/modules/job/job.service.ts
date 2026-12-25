import type { Database } from '../../db';
import { ApiError } from '../../utils/apiError';
import * as mediaRepo from '../media/media.repository';
import * as projectService from '../project/project.service';
import type { ProcessingJobEntity } from './job.interface';
import * as jobRepo from './job.repository';
import { canTransitionJobStatus } from './job.utils';
import type { CreateJobPayload } from './job.validation';

async function getOwnedJob(
  db: Database,
  ownerId: string,
  jobId: string,
): Promise<ProcessingJobEntity> {
  const job = await jobRepo.getJobById(db, jobId);
  if (!job) throw ApiError.notFound('Processing job not found.');
  if (job.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  return job;
}

export async function createJob(
  db: Database,
  ownerId: string,
  projectId: string,
  payload: CreateJobPayload,
): Promise<ProcessingJobEntity> {
  await projectService.getProjectById(db, ownerId, projectId);
  const existing = await jobRepo.getJobByIdempotencyKey(db, payload.idempotencyKey);
  if (existing) {
    if (existing.ownerId !== ownerId) throw ApiError.conflict('Idempotency key already used.');
    return existing;
  }
  const asset = await mediaRepo.getMediaById(db, payload.sourceAssetId);
  if (!asset || asset.projectId !== projectId) {
    throw ApiError.badRequest('Source asset does not belong to project.');
  }
  return jobRepo.createJob(db, {
    ownerId,
    projectId,
    sourceAssetId: payload.sourceAssetId,
    targetClipId: payload.targetClipId ?? null,
    jobType: payload.jobType,
    configJson: JSON.stringify(payload.config ?? {}),
    idempotencyKey: payload.idempotencyKey,
  });
}

export async function listJobsByProject(
  db: Database,
  ownerId: string,
  projectId: string,
): Promise<ProcessingJobEntity[]> {
  await projectService.getProjectById(db, ownerId, projectId);
  return jobRepo.listJobsByProject(db, projectId);
}

export async function getJobById(
  db: Database,
  ownerId: string,
  jobId: string,
): Promise<ProcessingJobEntity> {
  return getOwnedJob(db, ownerId, jobId);
}

export async function cancelJob(
  db: Database,
  ownerId: string,
  jobId: string,
): Promise<ProcessingJobEntity> {
  const job = await getOwnedJob(db, ownerId, jobId);
  const target = job.status === 'RUNNING' ? 'CANCEL_REQUESTED' : 'CANCELLED';
  if (!canTransitionJobStatus(job.status, target)) {
    throw ApiError.conflict(`Cannot cancel job in status ${job.status}.`);
  }
  const updated = await jobRepo.updateJobStatus(db, jobId, target);
  if (!updated) throw ApiError.notFound('Processing job not found.');
  return updated;
}

export async function retryJob(
  db: Database,
  ownerId: string,
  jobId: string,
): Promise<ProcessingJobEntity> {
  const job = await getOwnedJob(db, ownerId, jobId);
  if (!canTransitionJobStatus(job.status, 'QUEUED')) {
    throw ApiError.conflict(`Cannot retry job in status ${job.status}.`);
  }
  if (job.attemptCount >= job.maxAttempts) {
    throw ApiError.conflict('Maximum retry attempts reached.');
  }
  const updated = await jobRepo.updateJobStatus(db, jobId, 'QUEUED', {
    progress: 0,
    errorCode: null,
    errorMessage: null,
  });
  if (!updated) throw ApiError.notFound('Processing job not found.');
  return updated;
}

export async function getJobOutputs(
  db: Database,
  ownerId: string,
  jobId: string,
): Promise<{ jobId: string; status: string; outputObjectKey: string | null }> {
  const job = await getOwnedJob(db, ownerId, jobId);
  return { jobId: job.id, status: job.status, outputObjectKey: job.outputObjectKey };
}
