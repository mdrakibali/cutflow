import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  createMediaRoute,
  deleteMediaRoute,
  getMediaByIdRoute,
  getMediaByProjectRoute,
  getMediaDownloadUrlRoute,
  updateMediaRoute,
} from './media.routes';
import * as mediaService from './media.service';

export const getMediaById = catchAsync<typeof getMediaByIdRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const data = await mediaService.getMediaById(getDatabase(c.env), user.id, id);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Media asset retrieved', data });
});

export const getMediaDownloadUrl = catchAsync<typeof getMediaDownloadUrlRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { id } = c.req.valid('param');
    const data = await mediaService.getMediaDownloadUrl(getDatabase(c.env), c.env, user.id, id);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Download URL created', data });
  },
);

export const getMediaByProject = catchAsync<typeof getMediaByProjectRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const data = await mediaService.getMediaByProject(getDatabase(c.env), user.id, projectId);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Media assets retrieved', data });
  },
);

export const createMedia = catchAsync<typeof createMediaRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await mediaService.createMedia(getDatabase(c.env), user.id, projectId, payload);
  return sendResponse(c, {
    statusCode: StatusCodes.CREATED,
    message: 'Media metadata created',
    data,
  });
});

export const updateMedia = catchAsync<typeof updateMediaRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await mediaService.updateMedia(getDatabase(c.env), user.id, id, payload);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Media metadata updated', data });
});

export const deleteMedia = catchAsync<typeof deleteMediaRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  await mediaService.deleteMedia(getDatabase(c.env), user.id, id);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Media metadata deleted' });
});
