import { z } from '@hono/zod-openapi';

import { EXPORT_FORMATS, EXPORT_QUALITIES } from '../../db/schema/enums';

export const exportProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const upsertExportConfigSchema = z.object({
  resolution: z.string().min(1).max(20).openapi({ example: '1080p' }),
  format: z.enum(EXPORT_FORMATS).openapi({ example: 'MP4' }),
  frameRate: z.string().min(1).max(20).openapi({ example: '30 fps' }),
  quality: z.enum(EXPORT_QUALITIES).openapi({ example: 'High' }),
  outputFilename: z.string().min(1).max(100).openapi({ example: 'launch-video.mp4' }),
});

export type UpsertExportConfigPayload = z.infer<typeof upsertExportConfigSchema>;
