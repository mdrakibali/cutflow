import type { JOB_STATUSES, JOB_TYPES } from '../../db/schema/enums';

export type JobStatus = (typeof JOB_STATUSES)[number];
export type JobType = (typeof JOB_TYPES)[number];

const ALLOWED_TRANSITIONS: Record<JobStatus, readonly JobStatus[]> = {
  QUEUED: ['RUNNING', 'CANCELLED', 'FAILED'],
  RUNNING: ['RETRY_WAIT', 'COMPLETED', 'FAILED', 'CANCEL_REQUESTED'],
  RETRY_WAIT: ['RUNNING', 'FAILED', 'CANCELLED'],
  CANCEL_REQUESTED: ['CANCELLED', 'FAILED'],
  COMPLETED: [],
  FAILED: ['QUEUED'],
  CANCELLED: ['QUEUED'],
};

export function canTransitionJobStatus(from: JobStatus, to: JobStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function buildJobOutputKey(
  userId: string,
  projectId: string,
  jobId: string,
  extension: 'mp4' | 'mov' | 'jpg' | 'json' | 'mp3',
): string {
  const folder = extension === 'jpg' ? 'thumbnails' : extension === 'mp3' ? 'audio' : 'exports';
  return `users/${userId}/projects/${projectId}/${folder}/${jobId}.${extension}`;
}
