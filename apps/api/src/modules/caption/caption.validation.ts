import { z } from '@hono/zod-openapi';

import { CAPTION_STYLES } from '../../db/schema/enums';

export const captionIdParamSchema = z.object({ id: z.string().uuid() });
export const captionProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const createCaptionSchema = z
  .object({
    clipId: z.string().uuid().nullable().optional(),
    text: z.string().max(500),
    startMs: z.number().int().min(0),
    endMs: z.number().int().positive(),
    style: z.enum(CAPTION_STYLES).optional(),
    displayOrder: z.number().int().min(0),
  })
  .refine((data) => data.endMs > data.startMs, { message: 'endMs must be greater than startMs' });

export const updateCaptionSchema = z
  .object({
    text: z.string().max(500).optional(),
    startMs: z.number().int().min(0).optional(),
    endMs: z.number().int().positive().optional(),
    style: z.enum(CAPTION_STYLES).optional(),
    displayOrder: z.number().int().min(0).optional(),
  })
  .refine(
    (data) => data.startMs === undefined || data.endMs === undefined || data.endMs > data.startMs,
    { message: 'endMs must be greater than startMs' },
  );

export type CreateCaptionPayload = z.infer<typeof createCaptionSchema>;
export type UpdateCaptionPayload = z.infer<typeof updateCaptionSchema>;
