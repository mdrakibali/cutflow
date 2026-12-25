import * as ImagePicker from 'expo-image-picker';

import type { Filter } from '@/features/media/types/media';
import type { Clip } from '@/types/project';

export async function pickMedia(filter: Filter): Promise<Clip[] | null> {
  const mediaTypes: ImagePicker.MediaType[] =
    filter === 'Videos' ? ['videos'] : filter === 'Photos' ? ['images'] : ['videos', 'images'];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes,
    allowsMultipleSelection: true,
    orderedSelection: true,
    selectionLimit: 12,
    quality: 1,
  });
  if (result.canceled) return null;
  return result.assets.map<Clip>((asset) => ({
    id: asset.assetId ?? asset.uri,
    uri: asset.uri,
    kind: asset.type === 'image' ? 'image' : 'video',
    name:
      asset.fileName?.replace(/\.[^.]+$/, '') || (asset.type === 'image' ? 'Photo' : 'Video'),
    duration: asset.duration ?? (asset.type === 'image' ? 3000 : 0),
    role: 'Retake',
  }));
}
