import type { MiddlewareHandler } from 'hono';

import type { AppContext } from '../types';

export const requestLogger: MiddlewareHandler<AppContext> = async (c, next) => {
  const requestId = crypto.randomUUID();
  const start = Date.now();
  c.set('requestId', requestId);
  c.header('X-Request-Id', requestId);

  await next();

  console.log({
    event: 'http.request.completed',
    requestId,
    method: c.req.method,
    status: c.res.status,
    durationMs: Date.now() - start,
  });
};
