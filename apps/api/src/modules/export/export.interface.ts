import type { EXPORT_FORMATS, EXPORT_QUALITIES } from '../../db/schema/enums';

export type ExportFormat = (typeof EXPORT_FORMATS)[number];
export type ExportQuality = (typeof EXPORT_QUALITIES)[number];

export interface ExportConfigEntity {
  id: string;
  projectId: string;
  resolution: string;
  format: ExportFormat;
  frameRate: string;
  quality: ExportQuality;
  outputFilename: string;
  updatedAt: Date;
}
