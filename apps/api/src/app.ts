import { OpenAPIHono } from '@hono/zod-openapi';
import { apiReference } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { StatusCodes } from 'http-status-codes';

import { errorHandler } from './middleware/errorHandler.middleware';
import { rateLimiter } from './middleware/rateLimiter.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';
import { createApiRouter } from './routes';
import type { AppContext, SessionResolver } from './types';

function isAllowedOrigin(origin: string, appEnv?: string, devOrigins?: string): boolean {
  if (!origin || appEnv !== 'development') return false;
  const list = devOrigins ?? 'http://localhost:8081,http://127.0.0.1:8081';
  return list.split(',').some((item) => item.trim() === origin);
}

export function createApp(resolveSession?: SessionResolver) {
  const app = new OpenAPIHono<AppContext>();

  app.use('*', secureHeaders());
  app.use('*', requestLogger);
  app.use(
    '/api/v1/*',
    cors({
      origin: (origin, c) =>
        isAllowedOrigin(origin, c.env?.APP_ENV, c.env?.DEV_CORS_ORIGINS) ? origin : null,
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use('/api/*', rateLimiter);

  app.onError(errorHandler);
  app.notFound((c) =>
    c.json(
      {
        success: false,
        statusCode: StatusCodes.NOT_FOUND,
        message: 'Route not found.',
        requestId: c.get('requestId'),
        timestamp: new Date().toISOString(),
      },
      StatusCodes.NOT_FOUND,
    ),
  );

  app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Session Token',
  });

  app.route('/api', createApiRouter(resolveSession));

  app.doc('/openapi.json', {
    openapi: '3.1.0',
    info: {
      title: 'Cutflow API',
      version: '1.0.0',
      description: 'Cutflow Cloudflare Workers + D1 + Drizzle ORM API Reference.',
    },
  });

  app.get(
    '/reference',
    apiReference({
      theme: 'purple',
      pageTitle: 'Cutflow — API Reference',
      url: '/openapi.json',
    }),
  );

  app.get('/health', (c) => {
    c.header('Cache-Control', 'no-store');
    return c.json({ status: 'ok', service: 'cutflow-api' }, StatusCodes.OK);
  });

  return app;
}
