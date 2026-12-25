export type MediaAssetStatusDto = 'pending_upload' | 'ready' | 'missing';

export type MediaAssetDto = {
  id: string;
  ownerId: string;
  projectId: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  durationMs: number;
  width: number | null;
  height: number | null;
  storageRef: string | null;
  status: MediaAssetStatusDto;
  createdAt: string;
};

export type CreateMediaAssetRequest = {
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  durationMs: number;
  width?: number | null;
  height?: number | null;
  storageRef?: string | null;
};

export type UpdateMediaAssetRequest = {
  originalFilename?: string;
  storageRef?: string | null;
  status?: MediaAssetStatusDto;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAssetStatus(value: unknown): value is MediaAssetStatusDto {
  return value === 'pending_upload' || value === 'ready' || value === 'missing';
}

export function isDeviceLocalUri(value: string): boolean {
  const lower = value.trim().toLowerCase();
  return (
    lower.startsWith('file://') ||
    lower.startsWith('content://') ||
    lower.startsWith('ph://') ||
    lower.startsWith('assets-library://')
  );
}

export function isCreateMediaAssetRequest(value: unknown): value is CreateMediaAssetRequest {
  if (!isRecord(value)) return false;
  if (typeof value.originalFilename !== 'string' || value.originalFilename.trim().length < 1) {
    return false;
  }
  if (
    typeof value.mimeType !== 'string' ||
    (!value.mimeType.startsWith('video/') && !value.mimeType.startsWith('image/'))
  ) {
    return false;
  }
  if (
    typeof value.fileSize !== 'number' ||
    !Number.isFinite(value.fileSize) ||
    value.fileSize < 0
  ) {
    return false;
  }
  if (
    typeof value.durationMs !== 'number' ||
    !Number.isFinite(value.durationMs) ||
    value.durationMs < 0
  ) {
    return false;
  }
  if (
    typeof value.storageRef === 'string' &&
    value.storageRef.length > 0 &&
    isDeviceLocalUri(value.storageRef)
  ) {
    return false;
  }
  return true;
}

export function isUpdateMediaAssetRequest(value: unknown): value is UpdateMediaAssetRequest {
  if (!isRecord(value)) return false;
  if (
    value.originalFilename !== undefined &&
    (typeof value.originalFilename !== 'string' || value.originalFilename.trim().length < 1)
  ) {
    return false;
  }
  if (
    typeof value.storageRef === 'string' &&
    value.storageRef.length > 0 &&
    isDeviceLocalUri(value.storageRef)
  ) {
    return false;
  }
  if (value.status !== undefined && !isAssetStatus(value.status)) return false;
  return true;
}
