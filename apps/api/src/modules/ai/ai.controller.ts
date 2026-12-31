import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  audioReadyCallbackRoute,
  cancelAnalysisRoute,
  createAnalysisRoute,
  getAnalysisByIdRoute,
  listAnalysesByProjectRoute,
  retryAnalysisRoute,
} from './ai.routes';
import * as aiService from './ai.service';

function verifyProcessorSecret(
  headerValue: string | undefined,
  expected: string | undefined,
): boolean {
  if (!headerValue || !expected || headerValue.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= headerValue.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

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
  const data = await aiService.retryAnalysis(getDatabase(c.env), c.env, user.id, analysisId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'AI analysis re-queued', data });
});

export const audioReadyCallback = catchAsync<typeof audioReadyCallbackRoute, AppContext>(
  async (c) => {
    const provided = c.req.header('X-Processor-Secret');
    if (!verifyProcessorSecret(provided, c.env?.PROCESSOR_CALLBACK_SECRET)) {
      throw ApiError.unauthorized('Invalid processor callback credential.');
    }
    const { analysisId } = c.req.valid('param');
    const payload = c.req.valid('json');
    const data = await aiService.recordAudioReadyAndEnqueue(
      getDatabase(c.env),
      c.env,
      analysisId,
      payload,
    );
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Audio ready recorded', data });
  },
);
