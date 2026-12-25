import { createRoute, OpenAPIHono } from '@hono/zod-openapi';

import { createAuthMiddleware } from '../../middleware/auth.middleware';
import { defaultHook } from '../../middleware/defaultHook';
import type { AppContext, SessionResolver } from '../../types';
import { createErrorResponseSchema } from '../../utils/apiResponse';
import * as controller from './project.controller';
import {
  createProjectSchema,
  listProjectsQuerySchema,
  projectIdParamSchema,
  updateProjectSchema,
} from './project.validation';

export const getProjectsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Projects'],
  summary: 'List user projects',
  security: [{ bearerAuth: [] }],
  request: { query: listProjectsQuerySchema },
  responses: {
    200: { description: 'Projects retrieved successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const getProjectByIdRoute = createRoute({
  method: 'get',
  path: '/{id}',
  tags: ['Projects'],
  summary: 'Get project by ID',
  security: [{ bearerAuth: [] }],
  request: { params: projectIdParamSchema },
  responses: {
    200: { description: 'Project retrieved successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
    403: createErrorResponseSchema('Forbidden', 403),
    404: createErrorResponseSchema('Project not found', 404),
  },
});

export const createProjectRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Projects'],
  summary: 'Create project',
  security: [{ bearerAuth: [] }],
  request: {
    body: { content: { 'application/json': { schema: createProjectSchema } }, required: true },
  },
  responses: {
    201: { description: 'Project created successfully' },
    400: createErrorResponseSchema('Validation failed', 400),
    401: createErrorResponseSchema('Unauthorized', 401),
  },
});

export const updateProjectRoute = createRoute({
  method: 'patch',
  path: '/{id}',
  tags: ['Projects'],
  summary: 'Update project',
  security: [{ bearerAuth: [] }],
  request: {
    params: projectIdParamSchema,
    body: { content: { 'application/json': { schema: updateProjectSchema } }, required: true },
  },
  responses: {
    200: { description: 'Project updated successfully' },
    400: createErrorResponseSchema('Validation failed', 400),
    401: createErrorResponseSchema('Unauthorized', 401),
    403: createErrorResponseSchema('Forbidden', 403),
    404: createErrorResponseSchema('Project not found', 404),
    409: createErrorResponseSchema('Revision conflict', 409),
  },
});

export const deleteProjectRoute = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['Projects'],
  summary: 'Delete project',
  security: [{ bearerAuth: [] }],
  request: { params: projectIdParamSchema },
  responses: {
    200: { description: 'Project deleted successfully' },
    401: createErrorResponseSchema('Unauthorized', 401),
    403: createErrorResponseSchema('Forbidden', 403),
    404: createErrorResponseSchema('Project not found', 404),
  },
});

export function createProjectRouter(resolveSession?: SessionResolver) {
  const router = new OpenAPIHono<AppContext>({ defaultHook });
  router.use('*', createAuthMiddleware(resolveSession));
  router.openapi(getProjectsRoute, controller.getProjects);
  router.openapi(getProjectByIdRoute, controller.getProjectById);
  router.openapi(createProjectRoute, controller.createProject);
  router.openapi(updateProjectRoute, controller.updateProject);
  router.openapi(deleteProjectRoute, controller.deleteProject);
  return router;
}
