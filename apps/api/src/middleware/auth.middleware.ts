import type { MiddlewareHandler } from 'hono';

import type { AppContext, SessionResolver } from '../types';
import { ApiError } from '../utils/apiError';

export function createAuthMiddleware(
  resolveSession?: SessionResolver,
): MiddlewareHandler<AppContext> {
  return async (c, next) => {
    if (!resolveSession) {
      throw ApiError.unauthorized('Authentication is required.');
    }
    const user = await resolveSession(c.req.raw, c.env);
    if (!user) {
      throw ApiError.unauthorized('Authentication is required.');
    }
    c.set('user', user);
    await next();
  };
}

export const authMiddleware = createAuthMiddleware();
