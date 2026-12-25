import type { Hook } from '@hono/zod-openapi';
import { StatusCodes } from 'http-status-codes';

import type { AppContext } from '../types';

export const defaultHook: Hook<unknown, AppContext, string, unknown> = (result, c) => {
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    const message =
      errors
        .map((item) => (item.field ? `${item.field}: ${item.message}` : item.message))
        .join('. ') || 'Validation failed';

    return c.json(
      {
        success: false,
        statusCode: StatusCodes.BAD_REQUEST,
        message,
        errors,
        requestId: c.get('requestId'),
        timestamp: new Date().toISOString(),
      },
      StatusCodes.BAD_REQUEST,
    );
  }
  return undefined;
};
