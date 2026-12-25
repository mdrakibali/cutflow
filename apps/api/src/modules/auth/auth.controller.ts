import { StatusCodes } from 'http-status-codes';

import type { AppContext } from '../../types';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type { getMeRoute } from './auth.routes';
import * as authService from './auth.service';

export const getMe = catchAsync<typeof getMeRoute, AppContext>(async (c) => {
  const user = authService.getMe(c.get('user'));
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Authenticated user retrieved successfully',
    data: user,
  });
});
