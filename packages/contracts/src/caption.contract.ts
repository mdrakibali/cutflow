export type CaptionStyleDto = 'Clean' | 'Highlight' | 'Bold';

export type CaptionDto = {
  id: string;
  projectId: string;
  clipId: string | null;
  text: string;
  startMs: number;
  endMs: number;
  style: CaptionStyleDto;
  displayOrder: number;
};

export type CreateCaptionRequest = {
  clipId?: string | null;
  text: string;
  startMs: number;
  endMs: number;
  style?: CaptionStyleDto;
  displayOrder: number;
};

export type UpdateCaptionRequest = {
  text?: string;
  startMs?: number;
  endMs?: number;
  style?: CaptionStyleDto;
  displayOrder?: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStyle(value: unknown): value is CaptionStyleDto {
  return value === 'Clean' || value === 'Highlight' || value === 'Bold';
}

export function isCreateCaptionRequest(value: unknown): value is CreateCaptionRequest {
  if (!isRecord(value)) return false;
  if (typeof value.text !== 'string' || value.text.length > 500) return false;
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
  if (value.style !== undefined && !isStyle(value.style)) return false;
  if (
    typeof value.displayOrder !== 'number' ||
    !Number.isInteger(value.displayOrder) ||
    value.displayOrder < 0
  ) {
    return false;
  }
  return true;
}

export function isUpdateCaptionRequest(value: unknown): value is UpdateCaptionRequest {
  if (!isRecord(value)) return false;
  if (value.text !== undefined && (typeof value.text !== 'string' || value.text.length > 500)) {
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
  if (value.style !== undefined && !isStyle(value.style)) return false;
  if (
    value.displayOrder !== undefined &&
    (typeof value.displayOrder !== 'number' ||
      !Number.isInteger(value.displayOrder) ||
      value.displayOrder < 0)
  ) {
    return false;
  }
  return true;
}
