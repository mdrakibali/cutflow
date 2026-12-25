import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './clip.controller';
import {
  clipIdParamSchema,
  clipProjectParamSchema,
  createClipSchema,
  updateClipSchema,
} from './clip.validation';

export const getClipsByProjectRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/clips',
  tags: ['Clips'],
  summary: 'List clips for a project',
  security: [{ bearerAuth: [] }],
  request: { params: clipProjectParamSchema },
  responses: {
    200: { description: 'Clips retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const createClipRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/clips',
  tags: ['Clips'],
  summary: 'Create clip',
  security: [{ bearerAuth: [] }],
  request: {
    params: clipProjectParamSchema,
    body: { content: { 'application/json': { schema: createClipSchema } }, required: true },
  },
  responses: {
    201: { description: 'Clip created' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const updateClipRoute = createRoute({
  method: 'patch',
  path: '/clips/{id}',
  tags: ['Clips'],
  summary: 'Update clip',
  security: [{ bearerAuth: [] }],
  request: {
    params: clipIdParamSchema,
    body: { content: { 'application/json': { schema: updateClipSchema } }, required: true },
  },
  responses: {
    200: { description: 'Clip updated' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const deleteClipRoute = createRoute({
  method: 'delete',
  path: '/clips/{id}',
  tags: ['Clips'],
  summary: 'Delete clip',
  security: [{ bearerAuth: [] }],
  request: { params: clipIdParamSchema },
  responses: {
    200: { description: 'Clip deleted' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createClipRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/clips/*', auth);
  router.openapi(getClipsByProjectRoute, controller.getClipsByProject);
  router.openapi(createClipRoute, controller.createClip);
  router.openapi(updateClipRoute, controller.updateClip);
  router.openapi(deleteClipRoute, controller.deleteClip);
  return router;
}
