import { AUTH_ME_ROUTE, type AuthMeResponse } from '@cutflow/contracts';
import { Hono } from 'hono';

import type { ApiEnv } from '../types/env.type';
import { apiError } from '../utils/http-error';

export function createAuthRoutes() {
  return new Hono<ApiEnv>().get(AUTH_ME_ROUTE, (context) => {
    const user = context.var.authUser;
    if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
    return context.json<AuthMeResponse>({ user }, 200);
  });
}
