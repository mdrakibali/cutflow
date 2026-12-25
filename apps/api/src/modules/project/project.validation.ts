import { z } from '@hono/zod-openapi';

import { PROJECT_STATUSES } from '../../db/schema/enums';

export const projectIdParamSchema = z.object({
  id: z
    .string()
    .uuid('Invalid project ID')
    .openapi({ example: '123e4567-e89b-12d3-a456-426614174000' }),
});

export const listProjectsQuerySchema = z.object({
  page: z.string().optional().openapi({ example: '1' }),
  limit: z.string().optional().openapi({ example: '20' }),
});

export const createProjectSchema = z.object({
  name: z.string().min(1).max(80).openapi({ example: 'Launch Video' }),
  description: z
    .string()
    .max(500)
    .nullable()
    .optional()
    .openapi({ example: 'Product teaser draft' }),
  aspectRatio: z.string().min(1).max(16).optional().openapi({ example: '9:16' }),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  description: z.string().max(500).nullable().optional(),
  aspectRatio: z.string().min(1).max(16).optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
  expectedRevision: z.number().int().min(1).optional(),
});

export type CreateProjectPayload = z.infer<typeof createProjectSchema>;
export type UpdateProjectPayload = z.infer<typeof updateProjectSchema>;
export type ListProjectsQueryPayload = z.infer<typeof listProjectsQuerySchema>;
