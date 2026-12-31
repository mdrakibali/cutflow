import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './ai.controller';
import {
  analysisIdParamSchema,
  analysisProjectParamSchema,
  audioReadyCallbackSchema,
  createAnalysisSchema,
} from './ai.validation';

export const createAnalysisRoute = createRoute({
  method: 'post',
  path: '/projects/{projectId}/analyses',
  tags: ['AI Analysis'],
  summary: 'Start asynchronous AI highlight analysis',
  security: [{ bearerAuth: [] }],
  request: {
    params: analysisProjectParamSchema,
    body: { content: { 'application/json': { schema: createAnalysisSchema } }, required: true },
  },
  responses: {
    201: { description: 'AI analysis queued' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const listAnalysesByProjectRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/analyses',
  tags: ['AI Analysis'],
  summary: 'List AI analyses for a project',
  security: [{ bearerAuth: [] }],
  request: { params: analysisProjectParamSchema },
  responses: {
    200: { description: 'AI analyses retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const getAnalysisByIdRoute = createRoute({
  method: 'get',
  path: '/analyses/{analysisId}',
  tags: ['AI Analysis'],
  summary: 'Get AI analysis status and stage',
  security: [{ bearerAuth: [] }],
  request: { params: analysisIdParamSchema },
  responses: {
    200: { description: 'AI analysis retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const cancelAnalysisRoute = createRoute({
  method: 'post',
  path: '/analyses/{analysisId}/cancel',
  tags: ['AI Analysis'],
  summary: 'Cancel AI analysis',
  security: [{ bearerAuth: [] }],
  request: { params: analysisIdParamSchema },
  responses: {
    200: { description: 'AI analysis cancelled' },
    409: createErrorResponseSchema('Cannot cancel', 409),
  },
});

export const retryAnalysisRoute = createRoute({
  method: 'post',
  path: '/analyses/{analysisId}/retry',
  tags: ['AI Analysis'],
  summary: 'Retry a failed or cancelled AI analysis',
  security: [{ bearerAuth: [] }],
  request: { params: analysisIdParamSchema },
  responses: {
    200: { description: 'AI analysis re-queued' },
    409: createErrorResponseSchema('Cannot retry', 409),
  },
});

export const audioReadyCallbackRoute = createRoute({
  method: 'post',
  path: '/analyses/{analysisId}/audio-ready',
  tags: ['AI Analysis'],
  summary: 'Processor callback confirming extracted speech audio is ready in R2',
  request: {
    params: analysisIdParamSchema,
    body: {
      content: { 'application/json': { schema: audioReadyCallbackSchema } },
      required: true,
    },
  },
  responses: {
    200: { description: 'Audio ready recorded and analysis queued' },
    401: createErrorResponseSchema('Invalid processor credential', 401),
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createAiRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/projects/*', auth);
  router.use('/analyses/*', async (c, next) => {
    if (c.req.path.endsWith('/audio-ready') && c.req.method === 'POST') {
      await next();
      return;
    }
    return auth(c, next);
  });
  router.openapi(createAnalysisRoute, controller.createAnalysis);
  router.openapi(listAnalysesByProjectRoute, controller.listAnalysesByProject);
  router.openapi(getAnalysisByIdRoute, controller.getAnalysisById);
  router.openapi(cancelAnalysisRoute, controller.cancelAnalysis);
  router.openapi(retryAnalysisRoute, controller.retryAnalysis);
  router.openapi(audioReadyCallbackRoute, controller.audioReadyCallback);
  return router;
}
