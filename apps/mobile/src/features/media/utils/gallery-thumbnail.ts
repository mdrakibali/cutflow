import type { ImageSourcePropType } from 'react-native';

import {
  GALLERY_SOURCES,
  REFERENCE_FOOTAGE,
  VARIANTS,
} from '@/features/media/data/reference-gallery';
import type { Clip } from '@/types/project';

export function galleryThumbnail(clip: Clip, reference: boolean): ImageSourcePropType | undefined {
  if (reference)
    return GALLERY_SOURCES[
      VARIANTS[REFERENCE_FOOTAGE.findIndex((item) => item.id === clip.id)] ?? 0
    ];
  return clip.kind === 'image' && clip.uri ? { uri: clip.uri } : undefined;
}
