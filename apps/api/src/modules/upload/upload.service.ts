import type { Database } from '../../db';
import type { Bindings } from '../../types';
import { ApiError } from '../../utils/apiError';
import { buildSourceObjectKey, createR2PresignedUrl, getR2PresignConfig } from '../../utils/r2';
import * as mediaRepo from '../media/media.repository';
import * as projectService from '../project/project.service';
import { PRESIGNED_URL_TTL_SECONDS, UPLOAD_SESSION_TTL_MS } from './upload.constants';
import type {
  AuthorizePartsResult,
  UploadInitResult,
  UploadPartEntity,
  UploadSessionEntity,
} from './upload.interface';
import * as uploadRepo from './upload.repository';
import {
  calculatePartCount,
  canTransitionUploadStatus,
  selectPartSize,
  selectUploadMode,
} from './upload.utils';
import type {
  AuthorizePartsPayload,
  CompleteUploadPayload,
  CreateUploadPayload,
} from './upload.validation';

async function getOwnedSession(
  db: Database,
  ownerId: string,
  uploadId: string,
): Promise<UploadSessionEntity> {
  const session = await uploadRepo.getUploadSessionById(db, uploadId);
  if (!session) throw ApiError.notFound('Upload session not found.');
  if (session.ownerId !== ownerId) throw ApiError.forbidden('Access denied.');
  if (session.status !== 'COMPLETED' && session.expiresAt.getTime() < Date.now()) {
    await uploadRepo.updateUploadStatus(db, uploadId, 'EXPIRED');
    throw ApiError.badRequest('Upload session has expired.');
  }
  return session;
}

export async function createUploadSession(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  projectId: string,
  payload: CreateUploadPayload,
): Promise<UploadInitResult> {
  await projectService.getProjectById(db, ownerId, projectId);

  const uploadMode = selectUploadMode(payload.fileSize);
  const partSize = selectPartSize(payload.fileSize);
  const uploadId = crypto.randomUUID();
  const asset = await mediaRepo.createMedia(db, ownerId, projectId, {
    originalFilename: payload.originalFilename,
    mimeType: payload.mimeType,
    fileSize: payload.fileSize,
    durationMs: payload.durationMs ?? 0,
    width: payload.width ?? null,
    height: payload.height ?? null,
    storageRef: null,
  });
  const objectKey = buildSourceObjectKey(ownerId, projectId, asset.id);

  let multipartUploadId: string | null = null;
  if (uploadMode === 'multipart' && env?.R2_BUCKET) {
    const started = await env.R2_BUCKET.createMultipartUpload(objectKey, {
      httpMetadata: { contentType: payload.mimeType },
    });
    multipartUploadId = started.uploadId;
  }

  const session = await uploadRepo.createUploadSession(db, {
    id: uploadId,
    ownerId,
    projectId,
    assetId: asset.id,
    objectKey,
    uploadMode,
    multipartUploadId,
    originalFilename: payload.originalFilename.trim(),
    mimeType: payload.mimeType,
    expectedFileSize: payload.fileSize,
    partSize,
    expiresAt: new Date(Date.now() + UPLOAD_SESSION_TTL_MS),
  });

  const presignConfig = getR2PresignConfig(env);
  const uploadUrl =
    uploadMode === 'single' && presignConfig
      ? await createR2PresignedUrl({
          config: presignConfig,
          method: 'PUT',
          objectKey,
          expiresInSeconds: PRESIGNED_URL_TTL_SECONDS,
        })
      : null;

  return {
    session,
    partCount: calculatePartCount(payload.fileSize, partSize),
    uploadUrl,
    r2Configured: Boolean(presignConfig || env?.R2_BUCKET),
  };
}

export async function getUploadSession(
  db: Database,
  ownerId: string,
  uploadId: string,
): Promise<UploadSessionEntity> {
  return getOwnedSession(db, ownerId, uploadId);
}

export async function authorizeParts(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  uploadId: string,
  payload: AuthorizePartsPayload,
): Promise<AuthorizePartsResult> {
  const session = await getOwnedSession(db, ownerId, uploadId);
  if (session.uploadMode !== 'multipart' || !session.multipartUploadId) {
    throw ApiError.badRequest('Upload session is not a multipart upload.');
  }
  if (!canTransitionUploadStatus(session.status, 'UPLOADING')) {
    throw ApiError.conflict(`Cannot upload parts when status is ${session.status}.`);
  }
  const presignConfig = getR2PresignConfig(env);
  if (!presignConfig) {
    throw ApiError.internalServer('R2 presigned URL credentials are not configured.');
  }
  const maxParts = calculatePartCount(session.expectedFileSize, session.partSize);
  const urls = await Promise.all(
    payload.partNumbers.map(async (partNumber) => {
      if (partNumber > maxParts) {
        throw ApiError.badRequest(`Part number ${partNumber} exceeds total parts (${maxParts}).`);
      }
      const url = await createR2PresignedUrl({
        config: presignConfig,
        method: 'PUT',
        objectKey: session.objectKey,
        expiresInSeconds: PRESIGNED_URL_TTL_SECONDS,
        query: { partNumber: String(partNumber), uploadId: session.multipartUploadId ?? '' },
      });
      return { partNumber, url };
    }),
  );
  await uploadRepo.updateUploadStatus(db, uploadId, 'UPLOADING');
  return { uploadId, urls, expiresInSeconds: PRESIGNED_URL_TTL_SECONDS };
}

export async function listParts(
  db: Database,
  ownerId: string,
  uploadId: string,
): Promise<UploadPartEntity[]> {
  await getOwnedSession(db, ownerId, uploadId);
  return uploadRepo.listPartsBySession(db, uploadId);
}

export async function completeUpload(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  uploadId: string,
  payload: CompleteUploadPayload,
): Promise<UploadSessionEntity> {
  const session = await getOwnedSession(db, ownerId, uploadId);
  if (session.status === 'COMPLETED') return session;
  if (!canTransitionUploadStatus(session.status, 'COMPLETING')) {
    throw ApiError.conflict(`Cannot complete upload when status is ${session.status}.`);
  }

  await uploadRepo.updateUploadStatus(db, uploadId, 'COMPLETING');
  if (payload.parts?.length) {
    for (const part of payload.parts) {
      await uploadRepo.upsertUploadedPart(db, uploadId, part.partNumber, part.etag, part.sizeBytes);
    }
  }

  if (env?.R2_BUCKET) {
    if (session.uploadMode === 'multipart' && session.multipartUploadId) {
      const parts = await uploadRepo.listPartsBySession(db, uploadId);
      const multipart = env.R2_BUCKET.resumeMultipartUpload(
        session.objectKey,
        session.multipartUploadId,
      );
      await multipart.complete(parts.map((p) => ({ partNumber: p.partNumber, etag: p.etag })));
    }
    const head = await env.R2_BUCKET.head(session.objectKey);
    if (!head) {
      await uploadRepo.updateUploadStatus(db, uploadId, 'FAILED');
      throw ApiError.badRequest('Uploaded object was not found in storage.');
    }
    if (head.size !== session.expectedFileSize) {
      await uploadRepo.updateUploadStatus(db, uploadId, 'FAILED');
      throw ApiError.badRequest('Uploaded file size does not match expected size.');
    }
  }

  await mediaRepo.updateMedia(db, session.assetId, {
    storageRef: session.objectKey,
    status: env?.R2_BUCKET ? 'ready' : 'awaiting_verification',
  });
  const completed = await uploadRepo.updateUploadStatus(db, uploadId, 'COMPLETED');
  if (!completed) throw ApiError.internalServer('Failed to finalize upload session.');
  return completed;
}

export async function cancelUpload(
  db: Database,
  env: Bindings | undefined,
  ownerId: string,
  uploadId: string,
): Promise<UploadSessionEntity> {
  const session = await getOwnedSession(db, ownerId, uploadId);
  if (session.status === 'COMPLETED') {
    throw ApiError.conflict('Cannot cancel a completed upload.');
  }
  if (session.status === 'CANCELLED') return session;

  if (env?.R2_BUCKET && session.multipartUploadId) {
    const multipart = env.R2_BUCKET.resumeMultipartUpload(
      session.objectKey,
      session.multipartUploadId,
    );
    await multipart.abort();
  }
  const cancelled = await uploadRepo.updateUploadStatus(db, uploadId, 'CANCELLED');
  if (!cancelled) throw ApiError.internalServer('Failed to cancel upload session.');
  return cancelled;
}
