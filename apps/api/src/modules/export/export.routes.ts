import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './export.controller';
import { exportProjectParamSchema, upsertExportConfigSchema } from './export.validation';

export const getExportConfigRoute = createRoute({
  method: 'get',
  path: '/projects/{projectId}/export-config',
  tags: ['Export'],
  summary: 'Get project export configuration',
  security: [{ bearerAuth: [] }],
  request: { params: exportProjectParamSchema },
  responses: {
    200: { description: 'Export configuration retrieved' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const upsertExportConfigRoute = createRoute({
  method: 'put',
  path: '/projects/{projectId}/export-config',
  tags: ['Export'],
  summary: 'Save project export configuration',
  security: [{ bearerAuth: [] }],
  request: {
    params: exportProjectParamSchema,
    body: { content: { 'application/json': { schema: upsertExportConfigSchema } }, required: true },
  },
  responses: {
    200: { description: 'Export configuration saved' },
    400: createErrorResponseSchema('Validation failed', 400),
  },
});

export function createExportRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  router.use('/projects/*', createAuthMiddleware(resolveSession));
  router.openapi(getExportConfigRoute, controller.getExportConfig);
  router.openapi(upsertExportConfigRoute, controller.upsertExportConfig);
  return router;
}
