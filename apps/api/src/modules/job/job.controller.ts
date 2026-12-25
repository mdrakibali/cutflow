import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  cancelJobRoute,
  createJobRoute,
  getJobByIdRoute,
  getJobOutputsRoute,
  listJobsByProjectRoute,
  retryJobRoute,
} from './job.routes';
import * as jobService from './job.service';

export const createJob = catchAsync<typeof createJobRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { projectId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await jobService.createJob(getDatabase(c.env), user.id, projectId, payload);
  return sendResponse(c, {
    statusCode: StatusCodes.CREATED,
    message: 'Processing job queued',
    data,
  });
});

export const listJobsByProject = catchAsync<typeof listJobsByProjectRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const data = await jobService.listJobsByProject(getDatabase(c.env), user.id, projectId);
    return sendResponse(c, {
      statusCode: StatusCodes.OK,
      message: 'Processing jobs retrieved',
      data,
    });
  },
);

export const getJobById = catchAsync<typeof getJobByIdRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { jobId } = c.req.valid('param');
  const data = await jobService.getJobById(getDatabase(c.env), user.id, jobId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Processing job retrieved', data });
});

export const cancelJob = catchAsync<typeof cancelJobRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { jobId } = c.req.valid('param');
  const data = await jobService.cancelJob(getDatabase(c.env), user.id, jobId);
  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: 'Job cancellation recorded',
    data,
  });
});

export const retryJob = catchAsync<typeof retryJobRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { jobId } = c.req.valid('param');
  const data = await jobService.retryJob(getDatabase(c.env), user.id, jobId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Processing job re-queued', data });
});

export const getJobOutputs = catchAsync<typeof getJobOutputsRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { jobId } = c.req.valid('param');
  const data = await jobService.getJobOutputs(getDatabase(c.env), user.id, jobId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Job outputs retrieved', data });
});
