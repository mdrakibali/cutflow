export type ExportFormatDto = 'MP4' | 'MOV';
export type ExportQualityDto = 'Standard' | 'High';

export type ExportConfigDto = {
  id: string;
  projectId: string;
  resolution: string;
  format: ExportFormatDto;
  frameRate: string;
  quality: ExportQualityDto;
  outputFilename: string;
  updatedAt: string;
};

export type UpsertExportConfigRequest = {
  resolution: string;
  format: ExportFormatDto;
  frameRate: string;
  quality: ExportQualityDto;
  outputFilename: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isUpsertExportConfigRequest(value: unknown): value is UpsertExportConfigRequest {
  if (!isRecord(value)) return false;
  if (typeof value.resolution !== 'string' || value.resolution.trim().length === 0) return false;
  if (value.format !== 'MP4' && value.format !== 'MOV') return false;
  if (typeof value.frameRate !== 'string' || value.frameRate.trim().length === 0) return false;
  if (value.quality !== 'Standard' && value.quality !== 'High') return false;
  if (
    typeof value.outputFilename !== 'string' ||
    value.outputFilename.trim().length < 1 ||
    value.outputFilename.length > 100
  ) {
    return false;
  }
  return true;
}

export function isExportConfigDto(value: unknown): value is ExportConfigDto {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.projectId === 'string' &&
    typeof value.resolution === 'string' &&
    (value.format === 'MP4' || value.format === 'MOV') &&
    typeof value.frameRate === 'string' &&
    (value.quality === 'Standard' || value.quality === 'High') &&
    typeof value.outputFilename === 'string' &&
    typeof value.updatedAt === 'string'
  );
}
