import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './caption.controller';
import {
  captionIdParamSchema,
  captionProjectParamSchema,
  createCaptionSchema,
  updateCaptionSchema,
} from './caption.validation';

export const getCaptionsByProjectRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/captions',
  tags: ['Captions'],
  summary: 'List captions for a project',
  security: [{ bearerAuth: [] }],
  request: { params: captionProjectParamSchema },
  responses: {
    200: { description: 'Captions retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const createCaptionRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/captions',
  tags: ['Captions'],
  summary: 'Create caption',
  security: [{ bearerAuth: [] }],
  request: {
    params: captionProjectParamSchema,
    body: { content: { 'application/json': { schema: createCaptionSchema } }, required: true },
  },
  responses: {
    201: { description: 'Caption created' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const updateCaptionRoute = createRoute({
  method: 'patch',
  path: '/captions/{id}',
  tags: ['Captions'],
  summary: 'Update caption',
  security: [{ bearerAuth: [] }],
  request: {
    params: captionIdParamSchema,
    body: { content: { 'application/json': { schema: updateCaptionSchema } }, required: true },
  },
  responses: {
    200: { description: 'Caption updated' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const deleteCaptionRoute = createRoute({
  method: 'delete',
  path: '/captions/{id}',
  tags: ['Captions'],
  summary: 'Delete caption',
  security: [{ bearerAuth: [] }],
  request: { params: captionIdParamSchema },
  responses: {
    200: { description: 'Caption deleted' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createCaptionRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/captions/*', auth);
  router.openapi(getCaptionsByProjectRoute, controller.getCaptionsByProject);
  router.openapi(createCaptionRoute, controller.createCaption);
  router.openapi(updateCaptionRoute, controller.updateCaption);
  router.openapi(deleteCaptionRoute, controller.deleteCaption);
  return router;
}
