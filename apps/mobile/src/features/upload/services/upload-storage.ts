import AsyncStorage from '@react-native-async-storage/async-storage';

import { UPLOAD_QUEUE_STORAGE_KEY } from '@/features/upload/constants/upload-limits';
import type { UploadQueueItem } from '@/features/upload/types/upload';

function isUploadQueueItem(value: unknown): value is UploadQueueItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'uploadId' in value &&
    typeof value.uploadId === 'string' &&
    'projectId' in value &&
    typeof value.projectId === 'string' &&
    'assetId' in value &&
    typeof value.assetId === 'string' &&
    'localUri' in value &&
    typeof value.localUri === 'string' &&
    'totalBytes' in value &&
    typeof value.totalBytes === 'number'
  );
}

export async function loadUploadQueue(): Promise<UploadQueueItem[]> {
  const raw = await AsyncStorage.getItem(UPLOAD_QUEUE_STORAGE_KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed.filter(isUploadQueueItem) : [];
}

/** Persists upload queue metadata only — never stores video bytes, base64, or presigned URLs. */
export function persistUploadQueue(items: readonly UploadQueueItem[]) {
  return AsyncStorage.setItem(UPLOAD_QUEUE_STORAGE_KEY, JSON.stringify(items));
}
