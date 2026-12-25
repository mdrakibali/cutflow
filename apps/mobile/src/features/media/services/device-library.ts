import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import type { Filter } from '@/features/media/types/media';
import type { Clip } from '@/types/project';
import { validateImportedClips } from '@/utils/media-validation';

export async function pickMedia(filter: Filter): Promise<{
  clips: Clip[];
  rejected: string[];
  permissionDenied?: boolean;
} | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { clips: [], rejected: [], permissionDenied: true };
    }
  }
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
  const rawClips = result.assets.map<Clip>((asset) => {
    const duration =
      typeof asset.duration === 'number' && Number.isFinite(asset.duration) && asset.duration > 0
        ? asset.duration
        : asset.type === 'image'
          ? 3000
          : 0;
    return {
      id: asset.assetId ?? asset.uri,
      uri: asset.uri,
      kind: asset.type === 'image' ? 'image' : 'video',
      name: asset.fileName?.replace(/\.[^.]+$/, '') || (asset.type === 'image' ? 'Photo' : 'Video'),
      duration,
      sourceDuration: duration,
      fileSize: typeof asset.fileSize === 'number' ? asset.fileSize : undefined,
      mimeType: asset.mimeType ?? undefined,
      width: typeof asset.width === 'number' ? asset.width : undefined,
      height: typeof asset.height === 'number' ? asset.height : undefined,
      role: 'Retake',
    };
  });
  const { accepted, rejected } = validateImportedClips(rawClips);
  return { clips: accepted, rejected };
}
