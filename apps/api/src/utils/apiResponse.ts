import { z } from '@hono/zod-openapi';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { StatusCodes } from 'http-status-codes';

import type { ApiResponseOptions, AppContext } from '../types';

export function sendResponse<T>(c: Context<AppContext>, options: ApiResponseOptions<T>) {
  const statusCode = (options.statusCode ?? StatusCodes.OK) as ContentfulStatusCode;
  const payload = {
    success: statusCode >= 200 && statusCode < 300,
    statusCode,
    message: options.message,
    data: options.data ?? null,
    ...(options.meta !== undefined ? { meta: options.meta } : {}),
    timestamp: new Date().toISOString(),
  };

  return c.json(payload, statusCode);
}

export function createApiResponseSchema<T extends z.ZodType>(
  dataSchema: T,
  description = 'Successful response',
  statusCode = 200,
) {
  return {
    description,
    content: {
      'application/json': {
        schema: z.object({
          success: z.boolean().openapi({ example: true }),
          statusCode: z.number().openapi({ example: statusCode }),
          message: z.string().openapi({ example: description }),
          data: dataSchema,
          timestamp: z.string().openapi({ example: '2026-12-25T00:00:00.000Z' }),
        }),
      },
    },
  };
}

export function createErrorResponseSchema(description = 'Error response', statusCode = 400) {
  return {
    description,
    content: {
      'application/json': {
        schema: z.object({
          success: z.boolean().openapi({ example: false }),
          statusCode: z.number().openapi({ example: statusCode }),
          message: z.string().openapi({ example: description }),
          requestId: z.string().optional(),
          timestamp: z.string().openapi({ example: '2026-12-25T00:00:00.000Z' }),
        }),
      },
    },
  };
}
