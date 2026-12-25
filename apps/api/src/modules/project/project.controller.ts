import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import { buildPaginationMeta } from '../../utils/paginate';
import type {
  createProjectRoute,
  deleteProjectRoute,
  getProjectByIdRoute,
  getProjectsRoute,
  updateProjectRoute,
} from './project.routes';
import * as projectService from './project.service';

export const getProjects = catchAsync<typeof getProjectsRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const query = c.req.valid('query');
  const db = getDatabase(c.env);
  const { items, total, page, limit } = await projectService.getProjects(db, user.id, query);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Projects retrieved successfully',
    data: items,
    meta: buildPaginationMeta(total, page, limit),
  });
});

export const getProjectById = catchAsync<typeof getProjectByIdRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const db = getDatabase(c.env);
  const data = await projectService.getProjectById(db, user.id, id);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Project retrieved successfully',
    data,
  });
});

export const createProject = catchAsync<typeof createProjectRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const payload = c.req.valid('json');
  const db = getDatabase(c.env);
  const data = await projectService.createProject(db, user.id, payload);
  return sendResponse(c, {
    statusCode: StatusCodes.CREATED,
    message: 'Project created successfully',
    data,
  });
});

export const updateProject = catchAsync<typeof updateProjectRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const payload = c.req.valid('json');
  const db = getDatabase(c.env);
  const data = await projectService.updateProject(db, user.id, id, payload);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Project updated successfully',
    data,
  });
});

export const deleteProject = catchAsync<typeof deleteProjectRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const db = getDatabase(c.env);
  await projectService.deleteProject(db, user.id, id);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Project deleted successfully',
  });
});
