import type { JobStatus, JobType } from './job.utils';

export interface ProcessingJobEntity {
  id: string;
  ownerId: string;
  projectId: string;
  sourceAssetId: string;
  targetClipId: string | null;
  jobType: JobType;
  configJson: string;
  status: JobStatus;
  progress: number;
  attemptCount: number;
  maxAttempts: number;
  idempotencyKey: string;
  outputObjectKey: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProcessingQueueMessage {
  jobId: string;
  ownerId: string;
  projectId: string;
  sourceAssetId: string;
  jobType: JobType;
  attempt: number;
}
