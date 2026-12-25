import type { ApiErrorCode, ApiErrorResponse } from '@cutflow/contracts';
import type { Context } from 'hono';

import type { ApiEnv } from '../types/env.type';

export function apiError(
  context: Context<ApiEnv>,
  status: 400 | 401 | 403 | 404 | 409 | 413 | 500,
  code: ApiErrorCode,
  message: string,
) {
  return context.json<ApiErrorResponse>(
    { error: { code, message, requestId: context.var.requestId } },
    status,
  );
}

export async function readJsonBody(context: Context<ApiEnv>): Promise<unknown> {
  try {
    return await context.req.json();
  } catch {
    return undefined;
  }
}
