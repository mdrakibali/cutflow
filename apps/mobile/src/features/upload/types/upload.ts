export type UploadMode = 'single' | 'multipart';

export type LocalUploadStatus =
  | 'PENDING'
  | 'UPLOADING'
  | 'PAUSED'
  | 'COMPLETING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED';

export type UploadPartRecord = {
  partNumber: number;
  etag: string;
  sizeBytes: number;
};

export type UploadQueueItem = {
  uploadId: string;
  projectId: string;
  assetId: string;
  localUri: string;
  originalFilename: string;
  mimeType: string;
  totalBytes: number;
  uploadedBytes: number;
  partSize: number;
  mode: UploadMode;
  status: LocalUploadStatus;
  completedParts: UploadPartRecord[];
  errorMessage?: string;
  updatedAt: number;
};
