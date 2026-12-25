import { SINGLE_PART_THRESHOLD_BYTES } from '@/features/upload/constants/upload-limits';
import type { LocalUploadStatus, UploadMode } from '@/features/upload/types/upload';

export function selectUploadMode(fileSize: number): UploadMode {
  return fileSize <= SINGLE_PART_THRESHOLD_BYTES ? 'single' : 'multipart';
}

export function computeUploadProgress(uploadedBytes: number, totalBytes: number): number {
  if (totalBytes <= 0 || !Number.isFinite(uploadedBytes)) return 0;
  return Math.min(100, Math.max(0, Math.round((uploadedBytes / totalBytes) * 100)));
}

export function estimateEtaSeconds(
  uploadedBytes: number,
  totalBytes: number,
  bytesPerSecond: number,
): number | null {
  if (bytesPerSecond <= 0 || totalBytes <= uploadedBytes) return null;
  return Math.ceil((totalBytes - uploadedBytes) / bytesPerSecond);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function isResumableStatus(status: LocalUploadStatus): boolean {
  return status === 'PAUSED' || status === 'FAILED' || status === 'PENDING';
}
