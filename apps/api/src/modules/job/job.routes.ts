import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './job.controller';
import { createJobSchema, jobIdParamSchema, jobProjectParamSchema } from './job.validation';

export const createJobRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/jobs',
  tags: ['Processing Jobs'],
  summary: 'Queue a deterministic FFmpeg processing job',
  security: [{ bearerAuth: [] }],
  request: {
    params: jobProjectParamSchema,
    body: { content: { 'application/json': { schema: createJobSchema } }, required: true },
  },
  responses: {
    201: { description: 'Processing job queued' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const listJobsByProjectRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/jobs',
  tags: ['Processing Jobs'],
  summary: 'List processing jobs for a project',
  security: [{ bearerAuth: [] }],
  request: { params: jobProjectParamSchema },
  responses: {
    200: { description: 'Processing jobs retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const getJobByIdRoute = createRoute({
  method: 'get',
  path: '/jobs/{jobId}',
  tags: ['Processing Jobs'],
  summary: 'Get processing job status',
  security: [{ bearerAuth: [] }],
  request: { params: jobIdParamSchema },
  responses: {
    200: { description: 'Processing job retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const cancelJobRoute = createRoute({
  method: 'post',
  path: '/jobs/{jobId}/cancel',
  tags: ['Processing Jobs'],
  summary: 'Cancel queued or running processing job',
  security: [{ bearerAuth: [] }],
  request: { params: jobIdParamSchema },
  responses: {
    200: { description: 'Job cancellation recorded' },
    409: createErrorResponseSchema('Invalid transition', 409),
  },
});

export const retryJobRoute = createRoute({
  method: 'post',
  path: '/jobs/{jobId}/retry',
  tags: ['Processing Jobs'],
  summary: 'Retry a failed or cancelled job',
  security: [{ bearerAuth: [] }],
  request: { params: jobIdParamSchema },
  responses: {
    200: { description: 'Processing job re-queued' },
    409: createErrorResponseSchema('Cannot retry', 409),
  },
});

export const getJobOutputsRoute = createRoute({
  method: 'get',
  path: '/jobs/{jobId}/outputs',
  tags: ['Processing Jobs'],
  summary: 'Get verified output references for a job',
  security: [{ bearerAuth: [] }],
  request: { params: jobIdParamSchema },
  responses: {
    200: { description: 'Job outputs retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createJobRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/jobs/*', auth);
  router.openapi(createJobRoute, controller.createJob);
  router.openapi(listJobsByProjectRoute, controller.listJobsByProject);
  router.openapi(getJobByIdRoute, controller.getJobById);
  router.openapi(cancelJobRoute, controller.cancelJob);
  router.openapi(retryJobRoute, controller.retryJob);
  router.openapi(getJobOutputsRoute, controller.getJobOutputs);
  return router;
}
