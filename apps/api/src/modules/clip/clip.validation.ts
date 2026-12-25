import { z } from '@hono/zod-openapi';

import { CLIP_ROLES } from '../../db/schema/enums';

export const clipIdParamSchema = z.object({ id: z.string().uuid() });
export const clipProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const createClipSchema = z
  .object({
    sourceAssetId: z.string().uuid(),
    name: z.string().min(1).max(80),
    startMs: z.number().int().min(0),
    endMs: z.number().int().positive(),
    displayOrder: z.number().int().min(0),
    role: z.enum(CLIP_ROLES).optional(),
  })
  .refine((data) => data.endMs > data.startMs, { message: 'endMs must be greater than startMs' });

export const updateClipSchema = z
  .object({
    name: z.string().min(1).max(80).optional(),
    startMs: z.number().int().min(0).optional(),
    endMs: z.number().int().positive().optional(),
    displayOrder: z.number().int().min(0).optional(),
    role: z.enum(CLIP_ROLES).optional(),
  })
  .refine(
    (data) => data.startMs === undefined || data.endMs === undefined || data.endMs > data.startMs,
    { message: 'endMs must be greater than startMs' },
  );

export type CreateClipPayload = z.infer<typeof createClipSchema>;
export type UpdateClipPayload = z.infer<typeof updateClipSchema>;
