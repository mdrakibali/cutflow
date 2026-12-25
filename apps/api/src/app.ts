import {
  API_V1_PREFIX,
  HEALTH_ROUTE,
  type ApiErrorResponse,
  type HealthResponse,
} from '@cutflow/contracts';
import { Hono } from 'hono';

import { devCors } from './middleware/dev-cors.middleware';
import { requestLog } from './middleware/request-log.middleware';
import { createV1Routes, type V1RoutesOptions } from './routes/v1.routes';
import type { ApiEnv } from './types/env.type';

export function createApp(options: V1RoutesOptions = {}) {
  const app = new Hono<ApiEnv>();

  app.use('*', requestLog);
  app.use(`${API_V1_PREFIX}/*`, devCors);

  app.get(HEALTH_ROUTE, (context) => {
    context.header('Cache-Control', 'no-store');
    return context.json<HealthResponse>({ status: 'ok', service: 'cutflow-api' }, 200);
  });

  app.route(API_V1_PREFIX, createV1Routes(options));

  app.notFound((context) =>
    context.json<ApiErrorResponse>(
      {
        error: { code: 'NOT_FOUND', message: 'Route not found.', requestId: context.var.requestId },
      },
      404,
    ),
  );

  app.onError((_error, context) => {
    const { requestId } = context.var;
    console.error({ event: 'http.request.failed', requestId });

    return context.json<ApiErrorResponse>(
      { error: { code: 'INTERNAL_ERROR', message: 'Internal server error.', requestId } },
      500,
    );
  });

  return app;
}
