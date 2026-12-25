import { StatusCodes } from 'http-status-codes';

import { getDatabase } from '../../db';
import type { AppContext } from '../../types';
import { ApiError } from '../../utils/apiError';
import { sendResponse } from '../../utils/apiResponse';
import { catchAsync } from '../../utils/catchAsync';
import type {
  authorizePartsRoute,
  cancelUploadRoute,
  completeUploadRoute,
  createUploadSessionRoute,
  getUploadSessionRoute,
  listPartsRoute,
} from './upload.routes';
import * as uploadService from './upload.service';

export const createUploadSession = catchAsync<typeof createUploadSessionRoute, AppContext>(
  async (c) => {
    const user = c.get('user');
    if (!user) throw ApiError.unauthorized();
    const { projectId } = c.req.valid('param');
    const payload = c.req.valid('json');
    const data = await uploadService.createUploadSession(
      getDatabase(c.env),
      c.env,
      user.id,
      projectId,
      payload,
    );
    return sendResponse(c, {
      statusCode: StatusCodes.CREATED,
      message: 'Upload session created',
      data,
    });
  },
);

export const getUploadSession = catchAsync<typeof getUploadSessionRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { uploadId } = c.req.valid('param');
  const data = await uploadService.getUploadSession(getDatabase(c.env), user.id, uploadId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Upload session retrieved', data });
});

export const authorizeParts = catchAsync<typeof authorizePartsRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { uploadId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await uploadService.authorizeParts(
    getDatabase(c.env),
    c.env,
    user.id,
    uploadId,
    payload,
  );
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Part URLs authorized', data });
});

export const listParts = catchAsync<typeof listPartsRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { uploadId } = c.req.valid('param');
  const data = await uploadService.listParts(getDatabase(c.env), user.id, uploadId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Uploaded parts retrieved', data });
});

export const completeUpload = catchAsync<typeof completeUploadRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { uploadId } = c.req.valid('param');
  const payload = c.req.valid('json');
  const data = await uploadService.completeUpload(
    getDatabase(c.env),
    c.env,
    user.id,
    uploadId,
    payload,
  );
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Upload completed', data });
});

export const cancelUpload = catchAsync<typeof cancelUploadRoute, AppContext>(async (c) => {
  const user = c.get('user');
  if (!user) throw ApiError.unauthorized();
  const { uploadId } = c.req.valid('param');
  const data = await uploadService.cancelUpload(getDatabase(c.env), c.env, user.id, uploadId);
  return sendResponse(c, { statusCode: StatusCodes.OK, message: 'Upload cancelled', data });
});
