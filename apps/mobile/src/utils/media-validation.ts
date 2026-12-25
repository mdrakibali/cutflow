import type { Clip } from '@/types/project';

export const MAX_MEDIA_FILE_BYTES = 2 * 1024 * 1024 * 1024;
const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'm4v', 'webm', 'mkv']);
const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif']);

function extensionOf(value?: string) {
  if (!value) return '';
  const clean = value.split('?')[0]?.split('#')[0] ?? '';
  const dot = clean.lastIndexOf('.');
  return dot >= 0 ? clean.slice(dot + 1).toLowerCase() : '';
}

export function isSupportedClip(clip: Clip) {
  if (!clip.uri || !clip.uri.trim()) {
    return { valid: false, reason: 'Missing file reference.' } as const;
  }
  if (typeof clip.fileSize === 'number' && clip.fileSize > MAX_MEDIA_FILE_BYTES) {
    return { valid: false, reason: 'File exceeds the 2 GB local limit.' } as const;
  }
  const mime = clip.mimeType?.toLowerCase();
  if (mime) {
    if (mime.startsWith('video/') || mime.startsWith('image/')) {
      return { valid: true } as const;
    }
    return { valid: false, reason: 'Unsupported media format.' } as const;
  }
  const ext = extensionOf(clip.name) || extensionOf(clip.uri);
  if (ext && !VIDEO_EXTENSIONS.has(ext) && !IMAGE_EXTENSIONS.has(ext)) {
    return { valid: false, reason: `Unsupported .${ext} format.` } as const;
  }
  return { valid: true } as const;
}

export function validateImportedClips(clips: readonly Clip[]) {
  const accepted: Clip[] = [];
  const rejected: string[] = [];
  for (const clip of clips) {
    const check = isSupportedClip(clip);
    if (check.valid) accepted.push(clip);
    else rejected.push(`${clip.name}: ${check.reason}`);
  }
  return { accepted, rejected };
}
