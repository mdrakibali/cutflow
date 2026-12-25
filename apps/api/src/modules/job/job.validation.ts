import { z } from '@hono/zod-openapi';

import { JOB_TYPES } from '../../db/schema/enums';
import { ALLOWED_ASPECT_RATIOS, ALLOWED_RESOLUTIONS } from './job.constants';

export const jobIdParamSchema = z.object({ jobId: z.string().uuid() });
export const jobProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const jobConfigSchema = z
  .object({
    startMs: z.number().int().min(0).optional(),
    endMs: z.number().int().positive().optional(),
    trimMode: z.enum(['copy', 'accurate']).optional(),
    aspectRatio: z.enum(ALLOWED_ASPECT_RATIOS).optional(),
    resolution: z.enum(ALLOWED_RESOLUTIONS).optional(),
    format: z.enum(['MP4', 'MOV']).optional(),
    thumbnailTimeMs: z.number().int().min(0).optional(),
  })
  .refine(
    (cfg) => cfg.startMs === undefined || cfg.endMs === undefined || cfg.endMs > cfg.startMs,
    { message: 'endMs must be greater than startMs' },
  );

export const createJobSchema = z.object({
  sourceAssetId: z.string().uuid(),
  targetClipId: z.string().uuid().nullable().optional(),
  jobType: z.enum(JOB_TYPES),
  idempotencyKey: z.string().trim().min(8).max(120),
  config: jobConfigSchema.optional(),
});

export type CreateJobPayload = z.infer<typeof createJobSchema>;
