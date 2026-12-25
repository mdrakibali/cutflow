import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './media.controller';
import {
  createMediaSchema,
  mediaIdParamSchema,
  mediaProjectParamSchema,
  updateMediaSchema,
} from './media.validation';

export const getMediaByProjectRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/assets',
  tags: ['Media Metadata'],
  summary: 'List media metadata for a project',
  security: [{ bearerAuth: [] }],
  request: { params: mediaProjectParamSchema },
  responses: {
    200: { description: 'Media assets retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const createMediaRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/assets',
  tags: ['Media Metadata'],
  summary: 'Register media metadata (no binaries)',
  security: [{ bearerAuth: [] }],
  request: {
    params: mediaProjectParamSchema,
    body: { content: { 'application/json': { schema: createMediaSchema } }, required: true },
  },
  responses: {
    201: { description: 'Media metadata created' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const getMediaByIdRoute = createRoute({
  method: 'get',
  path: '/assets/{id}',
  tags: ['Media Metadata'],
  summary: 'Get media asset metadata by ID',
  security: [{ bearerAuth: [] }],
  request: { params: mediaIdParamSchema },
  responses: {
    200: { description: 'Media asset retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const getMediaDownloadUrlRoute = createRoute({
  method: 'get',
  path: '/assets/{id}/download-url',
  tags: ['Media Metadata'],
  summary: 'Generate short-lived presigned download URL',
  security: [{ bearerAuth: [] }],
  request: { params: mediaIdParamSchema },
  responses: {
    200: { description: 'Download URL created' },
    400: createErrorResponseSchema('Not uploaded', 400),
  },
});

export const updateMediaRoute = createRoute({
  method: 'patch',
  path: '/assets/{id}',
  tags: ['Media Metadata'],
  summary: 'Update media metadata',
  security: [{ bearerAuth: [] }],
  request: {
    params: mediaIdParamSchema,
    body: { content: { 'application/json': { schema: updateMediaSchema } }, required: true },
  },
  responses: {
    200: { description: 'Media metadata updated' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const deleteMediaRoute = createRoute({
  method: 'delete',
  path: '/assets/{id}',
  tags: ['Media Metadata'],
  summary: 'Delete media metadata',
  security: [{ bearerAuth: [] }],
  request: { params: mediaIdParamSchema },
  responses: {
    200: { description: 'Media metadata deleted' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createMediaRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/assets/*', auth);
  router.openapi(getMediaByProjectRoute, controller.getMediaByProject);
  router.openapi(getMediaByIdRoute, controller.getMediaById);
  router.openapi(getMediaDownloadUrlRoute, controller.getMediaDownloadUrl);
  router.openapi(createMediaRoute, controller.createMedia);
  router.openapi(updateMediaRoute, controller.updateMedia);
  router.openapi(deleteMediaRoute, controller.deleteMedia);
  return router;
}
