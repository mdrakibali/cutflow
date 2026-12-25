import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  createClipRoute,
  deleteClipRoute,
  getClipsByProjectRoute,
  updateClipRoute,
} from './clip.routes';
import * as clipService from './clip.service';

export const getClipsByProject = catchAsync<typeof getClipsByProjectRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const data = await clipService.getClipsByProject(getDatabase(c.env), user.id, projectId);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Clips retrieved', data });
  },
);

export const createClip = catchAsync<typeof createClipRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await clipService.createClip(getDatabase(c.env), user.id, projectId, payload);
  return sendResponse(c, { statusCode: StatusCodes.CREATED, message: 'Clip created', data });
});

export const updateClip = catchAsync<typeof updateClipRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await clipService.updateClip(getDatabase(c.env), user.id, id, payload);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Clip updated', data });
});

export const deleteClip = catchAsync<typeof deleteClipRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  await clipService.deleteClip(getDatabase(c.env), user.id, id);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Clip deleted' });
});
