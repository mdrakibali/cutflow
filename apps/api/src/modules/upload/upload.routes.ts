import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './upload.controller';
import {
  authorizePartsSchema,
  completeUploadSchema,
  createUploadSchema,
  uploadIdParamSchema,
  uploadProjectParamSchema,
} from './upload.validation';

export const createUploadSessionRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/uploads',
  tags: ['Uploads'],
  summary: 'Initialize single-part or multipart upload session',
  security: [{ bearerAuth: [] }],
  request: {
    params: uploadProjectParamSchema,
    body: { content: { 'application/json': { schema: createUploadSchema } }, required: true },
  },
  responses: {
    201: { description: 'Upload session created' },
    400: createErrorResponseSchema('Validation failed', 400),
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const getUploadSessionRoute = createRoute({
  method: 'get',
  path: '/uploads/{uploadId}',
  tags: ['Uploads'],
  summary: 'Get upload session status',
  security: [{ bearerAuth: [] }],
  request: { params: uploadIdParamSchema },
  responses: {
    200: { description: 'Upload session retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const authorizePartsRoute = createRoute({
  method: 'post',
  path: '/uploads/{uploadId}/parts',
  tags: ['Uploads'],
  summary: 'Authorize presigned PUT URLs for multipart upload parts',
  security: [{ bearerAuth: [] }],
  request: {
    params: uploadIdParamSchema,
    body: { content: { 'application/json': { schema: authorizePartsSchema } }, required: true },
  },
  responses: {
    200: { description: 'Part URLs authorized' },
    400: createErrorResponseSchema('Invalid part request', 400),
  },
});

export const listPartsRoute = createRoute({
  method: 'get',
  path: '/uploads/{uploadId}/parts',
  tags: ['Uploads'],
  summary: 'List recorded uploaded parts',
  security: [{ bearerAuth: [] }],
  request: { params: uploadIdParamSchema },
  responses: {
    200: { description: 'Uploaded parts retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const completeUploadRoute = createRoute({
  method: 'post',
  path: '/uploads/{uploadId}/complete',
  tags: ['Uploads'],
  summary: 'Complete and verify upload session (idempotent)',
  security: [{ bearerAuth: [] }],
  request: {
    params: uploadIdParamSchema,
    body: { content: { 'application/json': { schema: completeUploadSchema } }, required: true },
  },
  responses: {
    200: { description: 'Upload completed' },
    409: createErrorResponseSchema('Invalid state transition', 409),
  },
});

export const cancelUploadRoute = createRoute({
  method: 'post',
  path: '/uploads/{uploadId}/cancel',
  tags: ['Uploads'],
  summary: 'Cancel upload session and abort multipart upload',
  security: [{ bearerAuth: [] }],
  request: { params: uploadIdParamSchema },
  responses: {
    200: { description: 'Upload cancelled' },
    409: createErrorResponseSchema('Cannot cancel completed upload', 409),
  },
});

export function createUploadRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/uploads/*', auth);
  router.openapi(createUploadSessionRoute, controller.createUploadSession);
  router.openapi(getUploadSessionRoute, controller.getUploadSession);
  router.openapi(authorizePartsRoute, controller.authorizeParts);
  router.openapi(listPartsRoute, controller.listParts);
  router.openapi(completeUploadRoute, controller.completeUpload);
  router.openapi(cancelUploadRoute, controller.cancelUpload);
  return router;
}
