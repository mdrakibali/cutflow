import type { AuthUserDto } from '@cutflow/contracts';
import type { MiddlewareHandler } from 'hono';

import type { ApiEnv } from '../types/env.type';
import { apiError } from '../utils/http-error';

export type SessionResolver = (request: Request) => Promise<AuthUserDto | null>;

export function requireAuth(resolveSession?: SessionResolver): MiddlewareHandler<ApiEnv> {
  return async (context, next) => {
    if (!resolveSession) {
      return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
    }
    const user = await resolveSession(context.req.raw);
    if (!user) {
      return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
    }
    context.set('authUser', user);
    await next();
  };
}
