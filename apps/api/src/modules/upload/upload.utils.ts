import type { UPLOAD_STATUSES } from '../../db/schema/enums';
import { DEFAULT_MULTIPART_PART_SIZE, SINGLE_PART_THRESHOLD_BYTES } from './upload.constants';

export type UploadStatus = (typeof UPLOAD_STATUSES)[number];
export type UploadMode = 'single' | 'multipart';

const ALLOWED_TRANSITIONS: Record<UploadStatus, readonly UploadStatus[]> = {
  PENDING: ['UPLOADING', 'COMPLETING', 'COMPLETED', 'FAILED', 'CANCELLED', 'EXPIRED'],
  UPLOADING: ['PAUSED', 'COMPLETING', 'COMPLETED', 'FAILED', 'CANCELLED', 'EXPIRED'],
  PAUSED: ['UPLOADING', 'COMPLETING', 'CANCELLED', 'EXPIRED'],
  COMPLETING: ['COMPLETED', 'FAILED'],
  COMPLETED: [],
  FAILED: ['UPLOADING', 'CANCELLED', 'EXPIRED'],
  CANCELLED: [],
  EXPIRED: [],
};

export function selectUploadMode(fileSize: number): UploadMode {
  return fileSize <= SINGLE_PART_THRESHOLD_BYTES ? 'single' : 'multipart';
}

export function selectPartSize(fileSize: number): number {
  return selectUploadMode(fileSize) === 'single' ? fileSize : DEFAULT_MULTIPART_PART_SIZE;
}

export function calculatePartCount(fileSize: number, partSize: number): number {
  if (fileSize <= 0 || partSize <= 0) return 0;
  return Math.ceil(fileSize / partSize);
}

export function canTransitionUploadStatus(from: UploadStatus, to: UploadStatus): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from].includes(to);
}
