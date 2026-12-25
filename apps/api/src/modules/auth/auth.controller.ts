import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  forgotPasswordRoute,
  getMeRoute,
  loginRoute,
  logoutRoute,
  registerRoute,
  resetPasswordRoute,
} from './auth.routes';
import * as authService from './auth.service';
import { extractBearerToken } from './auth.utils';

export const register = catchAsync<typeof registerRoute, AppContext>(async (c) => {
  const payload = c.req.valid('json');
  const data = await authService.register(getDatabase(c.env), payload);
  return sendResponse(c, {
    statusCode: StatusCodes.CREATED,
    message: 'Account created successfully',
    data,
  });
});

export const login = catchAsync<typeof loginRoute, AppContext>(async (c) => {
  const payload = c.req.valid('json');
  const data = await authService.login(getDatabase(c.env), payload);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Logged in successfully',
    data,
  });
});

export const logout = catchAsync<typeof logoutRoute, AppContext>(async (c) => {
  await authService.logout(getDatabase(c.env), extractBearerToken(c.req.raw));
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Logged out successfully',
  });
});

export const forgotPassword = catchAsync<typeof forgotPasswordRoute, AppContext>(async (c) => {
  const payload = c.req.valid('json');
  const data = await authService.forgotPassword(getDatabase(c.env), payload, c.env?.APP_ENV);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'If an account exists for that email, password reset instructions have been prepared.',
    data,
  });
});

export const resetPassword = catchAsync<typeof resetPasswordRoute, AppContext>(async (c) => {
  const payload = c.req.valid('json');
  await authService.resetPassword(getDatabase(c.env), payload);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Password updated successfully',
  });
});

export const getMe = catchAsync<typeof getMeRoute, AppContext>(async (c) => {
  const user = authService.getMe(c.get('user'));
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Authenticated user retrieved successfully',
    data: user,
  });
});
