import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './highlight.controller';
import {
  highlightAnalysisParamSchema,
  highlightIdParamSchema,
  updateHighlightSchema,
} from './highlight.validation';

export const listHighlightsByAnalysisRoute = createRoute({
  method: 'get',
  path: '/analyses/{analysisId}/highlights',
  tags: ['Highlights'],
  summary: 'List AI-suggested highlight clips for an analysis',
  security: [{ bearerAuth: [] }],
  request: { params: highlightAnalysisParamSchema },
  responses: {
    200: { description: 'Highlights retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const updateHighlightRoute = createRoute({
  method: 'patch',
  path: '/highlights/{highlightId}',
  tags: ['Highlights'],
  summary: 'Edit highlight title or boundaries',
  security: [{ bearerAuth: [] }],
  request: {
    params: highlightIdParamSchema,
    body: { content: { 'application/json': { schema: updateHighlightSchema } }, required: true },
  },
  responses: {
    200: { description: 'Highlight updated' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export const acceptHighlightRoute = createRoute({
  method: 'post',
  path: '/highlights/{highlightId}/accept',
  tags: ['Highlights'],
  summary: 'Accept highlight suggestion for clip processing',
  security: [{ bearerAuth: [] }],
  request: { params: highlightIdParamSchema },
  responses: {
    200: { description: 'Highlight accepted' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export const rejectHighlightRoute = createRoute({
  method: 'post',
  path: '/highlights/{highlightId}/reject',
  tags: ['Highlights'],
  summary: 'Reject highlight suggestion',
  security: [{ bearerAuth: [] }],
  request: { params: highlightIdParamSchema },
  responses: {
    200: { description: 'Highlight rejected' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createHighlightRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/analyses/*', auth);
  router.use('/highlights/*', auth);
  router.openapi(listHighlightsByAnalysisRoute, controller.listHighlightsByAnalysis);
  router.openapi(updateHighlightRoute, controller.updateHighlight);
  router.openapi(acceptHighlightRoute, controller.acceptHighlight);
  router.openapi(rejectHighlightRoute, controller.rejectHighlight);
  return router;
}
