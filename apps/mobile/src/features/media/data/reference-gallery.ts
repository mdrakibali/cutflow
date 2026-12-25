import { DESIGN_ASSETS } from '@/constants/design-assets';
import type { Clip } from '@/types/project';

export const GALLERY_SOURCES = [
  DESIGN_ASSETS.creatorPortrait,
  DESIGN_ASSETS.creatorWide,
  DESIGN_ASSETS.deskBRoll,
];
const DURATIONS = [102, 38, 21, 54, 13, 26, 70, 32, 47, 10, 9, 64];
export const VARIANTS = [0, 1, 2, 1, 2, 0, 2, 0, 1, 2, 1, 0];
export const REFERENCE_FOOTAGE = DURATIONS.map<Clip>((duration, index) => ({
  id: `design-clip-${index}`,
  name: `Clip ${index + 1}`,
  kind: 'video',
  duration: duration * 1000,
  role: 'Retake',
}));
