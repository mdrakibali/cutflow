import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';

import { createAiRouter } from '../../modules/ai/ai.routes';
import { createAuthRouter } from '../../modules/auth/auth.routes';
import { createCaptionRouter } from '../../modules/caption/caption.routes';
import { createClipRouter } from '../../modules/clip/clip.routes';
import { createExportRouter } from '../../modules/export/export.routes';
import { createHighlightRouter } from '../../modules/highlight/highlight.routes';
import { createJobRouter } from '../../modules/job/job.routes';
import { createMediaRouter } from '../../modules/media/media.routes';
import { createProjectRouter } from '../../modules/project/project.routes';
import { createTranscriptRouter } from '../../modules/transcript/transcript.routes';
import { createUploadRouter } from '../../modules/upload/upload.routes';
import { createUserRouter } from '../../modules/user/user.routes';
import type { AppContext, SessionResolver } from '../../types';

export const healthV1Route = createRoute({
  method: 'get',
  path: '/health',
  tags: ['System'],
  summary: 'API v1 health check',
  responses: {
    200: {
      description: 'Service is healthy',
      content: {
        'application/json': {
          schema: z.object({
            status: z.literal('ok'),
            service: z.literal('cutflow-api'),
            database: z.object({ engine: z.literal('Cloudflare D1'), configured: z.boolean() }),
          }),
        },
      },
    },
  },
});

export function createV1Router(resolveSession?: SessionResolver) {
  const v1Router = new OpenAPIHono<AppContext>();

  v1Router.openapi(healthV1Route, (c) => {
    c.header('Cache-Control', 'no-store');
    return c.json(
      {
        status: 'ok' as const,
        service: 'cutflow-api' as const,
        database: { engine: 'Cloudflare D1' as const, configured: Boolean(c.env?.DB) },
      },
      200,
    );
  });

  v1Router.route('/auth', createAuthRouter(resolveSession));
  v1Router.route('/users', createUserRouter(resolveSession));
  v1Router.route('/projects', createProjectRouter(resolveSession));
  v1Router.route('/', createMediaRouter(resolveSession));
  v1Router.route('/', createUploadRouter(resolveSession));
  v1Router.route('/', createJobRouter(resolveSession));
  v1Router.route('/', createAiRouter(resolveSession));
  v1Router.route('/', createTranscriptRouter(resolveSession));
  v1Router.route('/', createHighlightRouter(resolveSession));
  v1Router.route('/', createClipRouter(resolveSession));
  v1Router.route('/', createCaptionRouter(resolveSession));
  v1Router.route('/', createExportRouter(resolveSession));

  return v1Router;
}
