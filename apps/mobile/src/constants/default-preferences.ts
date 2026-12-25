import type { Preferences } from '@/types/project';

export const DEFAULT_PREFERENCES: Preferences = {
  language: 'English',
  captions: 'Auto',
  export: {
    resolution: '1080p',
    ratio: '9:16',
    frameRate: '30 fps',
    fileType: 'MP4',
    mode: 'On-device',
  },
};
