import { z } from '@hono/zod-openapi';

export const authMeResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  image: z.string().nullable(),
});
