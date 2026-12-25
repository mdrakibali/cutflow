export type ClipRoleDto = 'Main' | 'Retake' | 'Keep';

export type ClipDto = {
  id: string;
  projectId: string;
  sourceAssetId: string;
  name: string;
  startMs: number;
  endMs: number;
  displayOrder: number;
  role: ClipRoleDto;
  createdAt: string;
  updatedAt: string;
};

export type CreateClipRequest = {
  sourceAssetId: string;
  name: string;
  startMs: number;
  endMs: number;
  displayOrder: number;
  role?: ClipRoleDto;
};

export type UpdateClipRequest = {
  name?: string;
  startMs?: number;
  endMs?: number;
  displayOrder?: number;
  role?: ClipRoleDto;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRole(value: unknown): value is ClipRoleDto {
  return value === 'Main' || value === 'Retake' || value === 'Keep';
}

export function isCreateClipRequest(value: unknown): value is CreateClipRequest {
  if (!isRecord(value)) return false;
  if (typeof value.sourceAssetId !== 'string' || value.sourceAssetId.trim().length < 1) {
    return false;
  }
  if (typeof value.name !== 'string' || value.name.trim().length < 1 || value.name.length > 80) {
    return false;
  }
  if (
    typeof value.startMs !== 'number' ||
    typeof value.endMs !== 'number' ||
    !Number.isFinite(value.startMs) ||
    !Number.isFinite(value.endMs) ||
    value.startMs < 0 ||
    value.endMs <= value.startMs
  ) {
    return false;
  }
  if (
    typeof value.displayOrder !== 'number' ||
    !Number.isInteger(value.displayOrder) ||
    value.displayOrder < 0
  ) {
    return false;
  }
  if (value.role !== undefined && !isRole(value.role)) return false;
  return true;
}

export function isUpdateClipRequest(value: unknown): value is UpdateClipRequest {
  if (!isRecord(value)) return false;
  if (
    value.name !== undefined &&
    (typeof value.name !== 'string' || value.name.trim().length < 1 || value.name.length > 80)
  ) {
    return false;
  }
  if (
    value.startMs !== undefined &&
    (typeof value.startMs !== 'number' || !Number.isFinite(value.startMs) || value.startMs < 0)
  ) {
    return false;
  }
  if (
    value.endMs !== undefined &&
    (typeof value.endMs !== 'number' || !Number.isFinite(value.endMs) || value.endMs <= 0)
  ) {
    return false;
  }
  if (
    typeof value.startMs === 'number' &&
    typeof value.endMs === 'number' &&
    value.endMs <= value.startMs
  ) {
    return false;
  }
  if (
    value.displayOrder !== undefined &&
    (typeof value.displayOrder !== 'number' ||
      !Number.isInteger(value.displayOrder) ||
      value.displayOrder < 0)
  ) {
    return false;
  }
  if (value.role !== undefined && !isRole(value.role)) return false;
  return true;
}
