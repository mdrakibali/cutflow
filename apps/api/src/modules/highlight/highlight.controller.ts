import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  acceptHighlightRoute,
  listHighlightsByAnalysisRoute,
  rejectHighlightRoute,
  updateHighlightRoute,
} from './highlight.routes';
import * as highlightService from './highlight.service';

export const listHighlightsByAnalysis = catchAsync<
  typeof listHighlightsByAnalysisRoute,
  AppContext
>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { analysisId } = c.req.valid('param');
  const data = await highlightService.listHighlightsByAnalysis(
    getDatabase(c.env),
    user.id,
    analysisId,
  );
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Highlights retrieved', data });
});

export const updateHighlight = catchAsync<typeof updateHighlightRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { highlightId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await highlightService.updateHighlight(
    getDatabase(c.env),
    user.id,
    highlightId,
    payload,
  );
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Highlight updated', data });
});

export const acceptHighlight = catchAsync<typeof acceptHighlightRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { highlightId } = c.req.valid('param');
  const data = await highlightService.acceptHighlight(getDatabase(c.env), user.id, highlightId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Highlight accepted', data });
});

export const rejectHighlight = catchAsync<typeof rejectHighlightRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { highlightId } = c.req.valid('param');
  const data = await highlightService.rejectHighlight(getDatabase(c.env), user.id, highlightId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Highlight rejected', data });
});
