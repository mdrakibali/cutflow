export {
  detectFfmpegTools,
  generateThumbnail,
  probeMedia,
  transcodeVideo,
  trimVideo,
} from './modules/ffmpeg/ffmpeg.service';
export { extractSpeechAudio } from './modules/ffmpeg/audio.service';
export { withTempJobDir } from './utils/temp-workspace';
export { parseFfmpegProgressLine } from './utils/progress-parser';
export type {
  AspectRatio,
  MediaProbeMetadata,
  ProgressSnapshot,
  TargetResolution,
  ThumbnailOptions,
  TranscodeOptions,
  TrimMode,
  TrimOptions,
} from './types/processing';
