export const SINGLE_PART_THRESHOLD_BYTES = 16 * 1024 * 1024;
export const DEFAULT_MULTIPART_PART_SIZE = 8 * 1024 * 1024;
export const MIN_MULTIPART_PART_SIZE = 5 * 1024 * 1024;
export const MAX_UPLOAD_FILE_BYTES = 2 * 1024 * 1024 * 1024;
export const MAX_MULTIPART_PARTS = 10_000;
export const UPLOAD_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const PRESIGNED_URL_TTL_SECONDS = 900;

export const ALLOWED_MEDIA_MIME_PREFIXES = ['video/', 'image/'] as const;
