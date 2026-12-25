import {
  isCreateProjectRequest,
  isUpdateProjectRequest,
  parsePaginationQuery,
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

export function createProjectRoutes(repo: WorkspaceRepository) {
  return new Hono<ApiEnv>()
    .get('/', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const page = parsePaginationQuery(context.req.query('limit'), context.req.query('offset'));
      const data = await repo.listProjects(user.id, page);
      return context.json(data, 200);
    })
    .post('/', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isCreateProjectRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid project payload.');
      }
      const result = await repo.createProject(user.id, body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 201);
    })
    .get('/:projectId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.getProject(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .patch('/:projectId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const body = await readJsonBody(context);
      if (!isUpdateProjectRequest(body)) {
        return apiError(context, 400, 'BAD_REQUEST', 'Invalid project update payload.');
      }
      const result = await repo.updateProject(user.id, context.req.param('projectId'), body);
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    })
    .delete('/:projectId', async (context) => {
      const user = context.var.authUser;
      if (!user) return apiError(context, 401, 'UNAUTHORIZED', 'Authentication is required.');
      const result = await repo.deleteProject(user.id, context.req.param('projectId'));
      if (!result.ok) return apiError(context, statusFor(result.code), result.code, result.message);
      return context.json(result.value, 200);
    });
}
