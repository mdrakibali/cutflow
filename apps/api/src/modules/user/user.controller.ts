import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type { getProfileRoute, updateProfileRoute } from './user.routes';
import * as userService from './user.service';

export const getProfile = catchAsync<typeof getProfileRoute, AppContext>(async (c) => {
  const currentUser = c.get('user');
  if (!currentUser) throw ApiError.unauthorized();
  const db = getDatabase(c.env);
  const data = await userService.getProfile(db, currentUser.id);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'User profile retrieved successfully',
    data,
  });
});

export const updateProfile = catchAsync<typeof updateProfileRoute, AppContext>(async (c) => {
  const currentUser = c.get('user');
  if (!currentUser) throw ApiError.unauthorized();
  const payload = c.req.valid('json');
  const db = getDatabase(c.env);
  const data = await userService.updateProfile(db, currentUser.id, payload);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'User profile updated successfully',
    data,
  });
});
