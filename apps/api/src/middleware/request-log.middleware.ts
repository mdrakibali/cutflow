import { createMiddleware } from 'hono/factory';

import type { ApiEnv } from '../types/env.type';

export const requestLog = createMiddleware<ApiEnv>(async (context, next) => {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();
  context.set('requestId', requestId);
  context.header('X-Request-Id', requestId);

  await next();

  console.info({
    event: 'http.request.completed',
    requestId,
    method: context.req.method,
    status: context.res.status,
    durationMs: Date.now() - startedAt,
  });
});
