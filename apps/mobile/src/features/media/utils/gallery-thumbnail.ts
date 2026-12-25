import type { ImageSourcePropType } from 'react-native';

import {
  gallerySources,
  referenceFootage,
  variants,
} from '@/features/media/data/reference-gallery';
import type { Clip } from '@/types/project';

export function galleryThumbnail(clip: Clip, reference: boolean): ImageSourcePropType | undefined {
  if (reference)
    return gallerySources[variants[referenceFootage.findIndex((item) => item.id === clip.id)] ?? 0];
  return clip.kind === 'image' && clip.uri ? { uri: clip.uri } : undefined;
}
