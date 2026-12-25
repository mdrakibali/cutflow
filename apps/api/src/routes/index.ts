import { OpenAPIHono } from '@hono/zod-openapi';

import type { AppContext, SessionResolver } from '../types';
import { createV1Router } from './v1';

export function createApiRouter(resolveSession?: SessionResolver) {
  const apiRouter = new OpenAPIHono<AppContext>();
  apiRouter.route('/v1', createV1Router(resolveSession));
  return apiRouter;
}
