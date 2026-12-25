import { z } from '@hono/zod-openapi';

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(80).openapi({ example: 'Rakib Ali' }),
  image: z.string().url().nullable().optional().openapi({ example: null }),
});

export type UpdateProfilePayload = z.infer<typeof updateProfileSchema>;
