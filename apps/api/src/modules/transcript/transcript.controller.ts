import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type { getSegmentsByTranscriptRoute, getTranscriptByAssetRoute } from './transcript.routes';
import * as transcriptService from './transcript.service';

export const getTranscriptByAsset = catchAsync<typeof getTranscriptByAssetRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { assetId } = c.req.valid('param');
    const data = await transcriptService.getTranscriptByAsset(getDatabase(c.env), user.id, assetId);
    return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Transcript retrieved', data });
  },
);

export const getSegmentsByTranscript = catchAsync<typeof getSegmentsByTranscriptRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { transcriptId } = c.req.valid('param');
    const data = await transcriptService.getSegmentsByTranscript(
      getDatabase(c.env),
      user.id,
      transcriptId,
    );
    return sendResponse(c, {
      statusCode: StatusCodes.OK,
      message: 'Transcript segments retrieved',
      data,
    });
  },
);
