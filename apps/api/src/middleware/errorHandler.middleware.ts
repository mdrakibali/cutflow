import type { ErrorHandler } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod';

import { ApiError } from '../utils/apiError';

export const errorHandler: ErrorHandler = (err, c) => {
  const requestId = c.get('requestId') as string | undefined;

  if (err instanceof ApiError) {
    return c.json(
      {
        success: false,
        statusCode: err.statusCode,
        message: err.message,
        ...(err.errors !== undefined ? { errors: err.errors } : {}),
        requestId,
        timestamp: new Date().toISOString(),
      },
      err.statusCode as ContentfulStatusCode,
    );
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return c.json(
      {
        success: false,
        statusCode: StatusCodes.BAD_REQUEST,
        message: errors.map((e) => e.message).join('. ') || 'Validation failed',
        errors,
        requestId,
        timestamp: new Date().toISOString(),
      },
      StatusCodes.BAD_REQUEST,
    );
  }

  const message = err instanceof Error ? err.message : '';
  if (message.includes('UNIQUE constraint failed')) {
    return c.json(
      {
        success: false,
        statusCode: StatusCodes.CONFLICT,
        message: 'A record with these unique details already exists.',
        requestId,
        timestamp: new Date().toISOString(),
      },
      StatusCodes.CONFLICT,
    );
  }
  if (message.includes('FOREIGN KEY constraint failed')) {
    return c.json(
      {
        success: false,
        statusCode: StatusCodes.BAD_REQUEST,
        message: 'Referenced record does not exist.',
        requestId,
        timestamp: new Date().toISOString(),
      },
      StatusCodes.BAD_REQUEST,
    );
  }

  console.error({ event: 'http.request.failed', requestId });

  return c.json(
    {
      success: false,
      statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      requestId,
      timestamp: new Date().toISOString(),
    },
    StatusCodes.INTERNAL_SERVER_ERROR,
  );
};
