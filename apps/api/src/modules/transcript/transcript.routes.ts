import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './transcript.controller';

export const getTranscriptByAssetRoute = createRoute({
  method: 'get',
  path: '/assets/{assetId}/transcript',
  tags: ['Transcripts'],
  summary: 'Get latest transcript for a media asset',
  security: [{ bearerAuth: [] }],
  request: { params: z.object({ assetId: z.string().uuid() }) },
  responses: {
    200: { description: 'Transcript retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const getSegmentsByTranscriptRoute = createRoute({
  method: 'get',
  path: '/transcripts/{transcriptId}/segments',
  tags: ['Transcripts'],
  summary: 'List ordered transcript segments',
  security: [{ bearerAuth: [] }],
  request: { params: z.object({ transcriptId: z.string().uuid() }) },
  responses: {
    200: { description: 'Transcript segments retrieved' },
    404: createErrorResponseSchema('Not found', 404),
  },
});

export function createTranscriptRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  const auth = createAuthMiddleware(resolveSession);
  router.use('/assets/*', auth);
  router.use('/transcripts/*', auth);
  router.openapi(getTranscriptByAssetRoute, controller.getTranscriptByAsset);
  router.openapi(getSegmentsByTranscriptRoute, controller.getSegmentsByTranscript);
  return router;
}
