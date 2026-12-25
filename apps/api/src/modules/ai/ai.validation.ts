import { z } from '@hono/zod-openapi';

import { CONTENT_CATEGORIES } from '../../db/schema/enums';
import { DEFAULT_MAX_CLIP_MS, DEFAULT_MAX_SUGGESTIONS, DEFAULT_MIN_CLIP_MS } from './ai.constants';

export const analysisIdParamSchema = z.object({ analysisId: z.string().uuid() });
export const analysisProjectParamSchema = z.object({ projectId: z.string().uuid() });

export const analysisPreferencesSchema = z
  .object({
    minClipMs: z.number().int().min(5_000).max(180_000).default(DEFAULT_MIN_CLIP_MS),
    maxClipMs: z.number().int().min(10_000).max(300_000).default(DEFAULT_MAX_CLIP_MS),
    maxSuggestions: z.number().int().min(1).max(20).default(DEFAULT_MAX_SUGGESTIONS),
    aspectRatio: z.enum(['original', '9:16', '16:9', '1:1', '4:5']).default('9:16'),
    language: z.string().trim().min(2).max(16).default('auto'),
    category: z.enum(CONTENT_CATEGORIES).default('talking_head'),
    topicFocus: z.string().trim().max(120).optional(),
  })
  .refine((p) => p.maxClipMs >= p.minClipMs, {
    message: 'maxClipMs must be greater than or equal to minClipMs',
  });

export const createAnalysisSchema = z.object({
  sourceAssetId: z.string().uuid(),
  preferences: analysisPreferencesSchema.optional(),
});

export type CreateAnalysisPayload = z.infer<typeof createAnalysisSchema>;
