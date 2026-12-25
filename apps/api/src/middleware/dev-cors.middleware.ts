import { cors } from 'hono/cors';
import { createMiddleware } from 'hono/factory';

import { isAllowedDevOrigin, isDevelopment } from '../config/env.config';
import type { ApiEnv } from '../types/env.type';

const applyCors = cors({
  origin: (origin, context) => (isAllowedDevOrigin(context.env, origin) ? origin : undefined),
  allowMethods: ['GET'],
  exposeHeaders: ['X-Request-Id'],
});

export const devCors = createMiddleware<ApiEnv>(async (context, next) => {
  if (!isDevelopment(context.env)) {
    await next();
    return;
  }

  return applyCors(context, next);
});
