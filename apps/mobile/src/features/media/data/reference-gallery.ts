import { designAssets } from '@/constants/design-assets';
import type { Clip } from '@/types/project';

export const gallerySources = [
  designAssets.creatorPortrait,
  designAssets.creatorWide,
  designAssets.deskBRoll,
];
const durations = [102, 38, 21, 54, 13, 26, 70, 32, 47, 10, 9, 64];
export const variants = [0, 1, 2, 1, 2, 0, 2, 0, 1, 2, 1, 0];
export const referenceFootage = durations.map<Clip>((duration, index) => ({
  id: `design-clip-${index}`,
  name: `Clip ${index + 1}`,
  kind: 'video',
  duration: duration * 1000,
  role: 'Retake',
}));

