import {
  isCreateCaptionRequest,
  isCreateClipRequest,
  isUpdateCaptionRequest,
  isUpdateClipRequest,
  isUpsertExportConfigRequest,
} from '@cutflow/contracts';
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

export function createEditorRoutes(repo: WorkspaceRepository) {
  return new Hono<ApiEnv>()
    .get('/projects/:projectId/clips', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.listClips(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json({ items: result.value }, 200);
    })
    .post('/projects/:projectId/clips', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isCreateClipRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid clip payload.');
      }
      const result = await repo.createClip(user.id, context.req.param('projectId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 201);
    })
    .patch('/clips/:clipId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isUpdateClipRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid clip update payload.');
      }
      const result = await repo.updateClip(user.id, context.req.param('clipId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .delete('/clips/:clipId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.deleteClip(user.id, context.req.param('clipId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .get('/projects/:projectId/captions', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.listCaptions(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json({ items: result.value }, 200);
    })
    .post('/projects/:projectId/captions', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isCreateCaptionRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid caption payload.');
      }
      const result = await repo.createCaption(user.id, context.req.param('projectId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 201);
    })
    .patch('/captions/:captionId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isUpdateCaptionRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid caption update payload.');
      }
      const result = await repo.updateCaption(user.id, context.req.param('captionId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .delete('/captions/:captionId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.deleteCaption(user.id, context.req.param('captionId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .get('/projects/:projectId/export-config', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.getExportConfig(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json({ config: result.value }, 200);
    })
    .put('/projects/:projectId/export-config', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isUpsertExportConfigRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid export configuration payload.');
      }
      const result = await repo.upsertExportConfig(user.id, context.req.param('projectId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    });
}
