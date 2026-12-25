import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './user.controller';
import { updateProfileSchema } from './user.validation';

export const getProfileRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Users'],
  summary: 'Get current user profile',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'User profile retrieved successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
    404: createErrorResponseSchema('User not found', 404),
  },
});

export const updateProfileRoute = createRoute({
  method: 'patch',
  path: '/me',
  tags: ['Users'],
  summary: 'Update current user profile',
  security: [{ bearerAuth: [] }],
  request: {
    body: { content: { 'application/json': { schema: updateProfileSchema } }, required: true },
  },
  responses: {
    200: { description: 'User profile updated successfully' },
    400: createErrorResponseSchema('Validation failed', 400),
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export function createUserRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  router.use('*', createAuthMiddleware(resolveSession));
  router.openapi(getProfileRoute, controller.getProfile);
  router.openapi(updateProfileRoute, controller.updateProfile);
  return router;
}
