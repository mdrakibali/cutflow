import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './auth.controller';

export const getMeRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Authentication'],
  summary: 'Get authenticated user',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Authenticated user retrieved successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export function createAuthRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  router.use('*', createAuthMiddleware(resolveSession));
  router.openapi(getMeRoute, controller.getMe);
  return router;
}
