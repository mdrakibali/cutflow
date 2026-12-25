import { HEALTH_ROUTE, PROJECTS_ROUTE, type HealthResponse } from '@cutflow/contracts';
import { Hono } from 'hono';

import { requireAuth, type SessionResolver } from '../middleware/auth.middleware';
import type { WorkspaceRepository } from '../repositories/workspace-repository.type';
import type { ApiEnv } from '../types/env.type';
import { createAssetRoutes } from './assets.routes';
import { createAuthRoutes } from './auth.routes';
import { createEditorRoutes } from './editor.routes';
import { createProjectRoutes } from './projects.routes';

export type V1RoutesOptions = {
  resolveSession?: SessionResolver;
  repository?: WorkspaceRepository;
};

export function createV1Routes(options: V1RoutesOptions = {}) {
  const routes = new Hono<ApiEnv>().get(HEALTH_ROUTE, (context) => {
    context.header('Cache-Control', 'no-store');
    return context.json<HealthResponse>({ status: 'ok', service: 'cutflow-api' }, 200);
  });

  const auth = requireAuth(options.resolveSession);
  routes.use('/auth/*', auth);
  routes.route('/', createAuthRoutes());

  if (options.repository) {
    routes.use(PROJECTS_ROUTE, auth);
    routes.use(`${PROJECTS_ROUTE}/*`, auth);
    routes.use('/assets/*', auth);
    routes.use('/clips/*', auth);
    routes.use('/captions/*', auth);
    routes.route(PROJECTS_ROUTE, createProjectRoutes(options.repository));
    routes.route('/', createAssetRoutes(options.repository));
    routes.route('/', createEditorRoutes(options.repository));
  }

  return routes;
}

export const v1Routes = createV1Routes();
