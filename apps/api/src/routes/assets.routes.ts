import { isCreateMediaAssetRequest, isUpdateMediaAssetRequest } from '@cutflow/contracts';
import { Hono } from 'hono';

import type { WorkspaceRepository } from '../repositories/workspace-repository.type';
import type { ApiEnv } from '../types/env.type';
import { apiError, readJsonBody } from '../utils/http-error';

function statusFor(code: 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'BAD_REQUEST') {
  if (code === 'NOT_FOUND') return 404;
  if (code === 'FORBIDDEN') return 403;
  if (code === 'CONFLICT') return 409;
  return 400;
}

export function createAssetRoutes(repo: WorkspaceRepository) {
  return new Hono<ApiEnv>()
    .get('/projects/:projectId/assets', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.listAssets(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json({ items: result.value }, 200);
    })
    .post('/projects/:projectId/assets', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isCreateMediaAssetRequest(body)) {
        return apiError(
          context,
          400,
          'BAD_REQUEST',
          'Invalid media metadata. Device-local file URIs cannot be submitted.',
        );
      }
      const result = await repo.createAsset(user.id, context.req.param('projectId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 201);
    })
    .patch('/assets/:assetId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isUpdateMediaAssetRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid media metadata update.');
      }
      const result = await repo.updateAsset(user.id, context.req.param('assetId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .delete('/assets/:assetId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.deleteAsset(user.id, context.req.param('assetId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    });
}
