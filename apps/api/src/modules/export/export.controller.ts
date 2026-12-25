import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type { getExportConfigRoute, upsertExportConfigRoute } from './export.routes';
import * as exportService from './export.service';

export const getExportConfig = catchAsync<typeof getExportConfigRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const data = await exportService.getExportConfig(getDatabase(c.env), user.id, projectId);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Export configuration retrieved',
    data,
  });
});

export const upsertExportConfig = catchAsync<typeof upsertExportConfigRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const payload = c.req.valid('json');
    const data = await exportService.upsertExportConfig(
      getDatabase(c.env),
      user.id,
      projectId,
      payload,
    );
    return sendResponse(c, {
      statusCode: StatusCodes.OK,
      message: 'Export configuration saved',
      data,
    });
  },
);
