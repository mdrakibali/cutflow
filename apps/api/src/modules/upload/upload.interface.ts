import type { UploadMode, UploadStatus } from './upload.utils';

export interface UploadSessionEntity {
  id: string;
  ownerId: string;
  projectId: string;
  assetId: string;
  objectKey: string;
  uploadMode: UploadMode;
  multipartUploadId: string | null;
  originalFilename: string;
  mimeType: string;
  expectedFileSize: number;
  partSize: number;
  status: UploadStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UploadPartEntity {
  id: string;
  uploadSessionId: string;
  partNumber: number;
  etag: string;
  sizeBytes: number;
  createdAt: Date;
}

export interface UploadInitResult {
  session: UploadSessionEntity;
  partCount: number;
  uploadUrl: string | null;
  r2Configured: boolean;
}

export interface UploadPartUrl {
  partNumber: number;
  url: string;
}

export interface AuthorizePartsResult {
  uploadId: string;
  urls: UploadPartUrl[];
  expiresInSeconds: number;
}
