import { z } from '@hono/zod-openapi';

export const highlightIdParamSchema = z.object({ highlightId: z.string().uuid() });
export const highlightAnalysisParamSchema = z.object({ analysisId: z.string().uuid() });

export const updateHighlightSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    startMs: z.number().int().min(0).optional(),
    endMs: z.number().int().positive().optional(),
  })
  .refine(
    (data) => data.startMs === undefined || data.endMs === undefined || data.endMs > data.startMs,
    { message: 'endMs must be greater than startMs' },
  );

export type UpdateHighlightPayload = z.infer<typeof updateHighlightSchema>;
