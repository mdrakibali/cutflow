export const MAX_JOB_ATTEMPTS = 3;
export const ALLOWED_ASPECT_RATIOS = ['original', '9:16', '16:9', '1:1', '4:5'] as const;
export const ALLOWED_RESOLUTIONS = ['source', '720p', '1080p'] as const;
export const JOB_QUEUE_NAME = 'cutflow-processing-queue';
