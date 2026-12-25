import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  cancelAnalysisRoute,
  createAnalysisRoute,
  getAnalysisByIdRoute,
  listAnalysesByProjectRoute,
  retryAnalysisRoute,
} from './ai.routes';
import * as aiService from './ai.service';

export const createAnalysis = catchAsync<typeof createAnalysisRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await aiService.createAnalysis(
    getDatabase(c.env),
    c.env,
    user.id,
    projectId,
    payload,
  );
  return sendResponse(c, { statusCode: StatusCodes.CREATED, message: 'AI analysis queued', data });
});

export const listAnalysesByProject = catchAsync<typeof listAnalysesByProjectRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const data = await aiService.listAnalysesByProject(getDatabase(c.env), user.id, projectId);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'AI analyses retrieved', data });
  },
);

export const getAnalysisById = catchAsync<typeof getAnalysisByIdRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { analysisId } = c.req.valid('param');
  const data = await aiService.getAnalysisById(getDatabase(c.env), user.id, analysisId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'AI analysis retrieved', data });
});

export const cancelAnalysis = catchAsync<typeof cancelAnalysisRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { analysisId } = c.req.valid('param');
  const data = await aiService.cancelAnalysis(getDatabase(c.env), user.id, analysisId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'AI analysis cancelled', data });
});

export const retryAnalysis = catchAsync<typeof retryAnalysisRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { analysisId } = c.req.valid('param');
  const data = await aiService.retryAnalysis(getDatabase(c.env), user.id, analysisId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'AI analysis re-queued', data });
});
