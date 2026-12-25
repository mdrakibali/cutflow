import type { MiddlewareHandler } from 'hono';
import { StatusCodes } from 'http-status-codes';

import type { AppContext } from '../types';

export const rateLimiter: MiddlewareHandler<AppContext> = async (c, next) => {
  const kv = c.env?.KV_CACHE;
  if (!kv) {
    await next();
    return;
  }
  const ip = c.req.header('CF-Connecting-IP') ?? 'local';
  const bucket = Math.floor(Date.now() / 60_000);
  const key = `rl:${ip}:${bucket}`;
  const current = Number((await kv.get(key)) ?? '0');
  if (current >= 100) {
    return c.json(
      {
        success: false,
        statusCode: StatusCodes.TOO_MANY_REQUESTS,
        message: 'Too many requests. Please try again shortly.',
        requestId: c.get('requestId'),
        timestamp: new Date().toISOString(),
      },
      StatusCodes.TOO_MANY_REQUESTS,
    );
  }
  await kv.put(key, String(current + 1), { expirationTtl: 120 });
  await next();
};
