import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  createCaptionRoute,
  deleteCaptionRoute,
  getCaptionsByProjectRoute,
  updateCaptionRoute,
} from './caption.routes';
import * as captionService from './caption.service';

export const getCaptionsByProject = catchAsync<typeof getCaptionsByProjectRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const data = await captionService.getCaptionsByProject(getDatabase(c.env), user.id, projectId);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Captions retrieved', data });
  },
);

export const createCaption = catchAsync<typeof createCaptionRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await captionService.createCaption(getDatabase(c.env), user.id, projectId, payload);
  return sendResponse(c, { statusCode: StatusCodes.CREATED, message: 'Caption created', data });
});

export const updateCaption = catchAsync<typeof updateCaptionRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await captionService.updateCaption(getDatabase(c.env), user.id, id, payload);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Caption updated', data });
});

export const deleteCaption = catchAsync<typeof deleteCaptionRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { id } = c.req.valid('param');
  await captionService.deleteCaption(getDatabase(c.env), user.id, id);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Caption deleted' });
});
