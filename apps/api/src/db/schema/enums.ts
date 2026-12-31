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
export const JOB_TYPES = ['probe', 'thumbnail', 'trim', 'transcode', 'extract_audio'] as const;
export const JOB_STATUSES = [
  'QUEUED',
  'RUNNING',
  'RETRY_WAIT',
  'COMPLETED',
  'FAILED',
  'CANCEL_REQUESTED',
  'CANCELLED',
] as const;
export const TRANSCRIPT_STATUSES = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'] as const;
export const ANALYSIS_STAGES = [
  'PREPARING_MEDIA',
  'TRANSCRIBING',
  'ANALYZING',
  'RANKING',
  'REFINING',
  'SAVING_RESULTS',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
] as const;
export const HIGHLIGHT_STATUSES = ['SUGGESTED', 'ACCEPTED', 'REJECTED'] as const;
export const CONTENT_CATEGORIES = [
  'podcast',
  'interview',
  'education',
  'tutorial',
  'storytelling',
  'commentary',
  'talking_head',
] as const;
