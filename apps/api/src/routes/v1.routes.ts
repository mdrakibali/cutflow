import { HEALTH_ROUTE, type HealthResponse } from '@cutflow/contracts';
import { Hono } from 'hono';

import type { ApiEnv } from '../types/env.type';

export const v1Routes = new Hono<ApiEnv>().get(HEALTH_ROUTE, (context) => {
  context.header('Cache-Control', 'no-store');

  return context.json<HealthResponse>({ status: 'ok', service: 'cutflow-api' }, 200);
});
