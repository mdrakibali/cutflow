export const PROJECT_STATUSES = ['draft', 'ready', 'archived'] as const;
export const ASSET_STATUSES = [
  'pending_upload',
  'awaiting_verification',
  'ready',
  'missing',
] as const;
export const CLIP_ROLES = ['Main', 'Retake', 'Keep'] as const;
export const CAPTION_STYLES = ['Clean', 'Highlight', 'Bold'] as const;
export const EXPORT_FORMATS = ['MP4', 'MOV'] as const;
export const EXPORT_QUALITIES = ['Standard', 'High'] as const;
export const UPLOAD_MODES = ['single', 'multipart'] as const;
export const UPLOAD_STATUSES = [
  'PENDING',
  'UPLOADING',
  'PAUSED',
  'COMPLETING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
] as const;
export const JOB_TYPES = ['probe', 'thumbnail', 'trim', 'transcode'] as const;
export const JOB_STATUSES = [
  'QUEUED',
  'RUNNING',
  'RETRY_WAIT',
  'COMPLETED',
  'FAILED',
  'CANCEL_REQUESTED',
  'CANCELLED',
] as const;
