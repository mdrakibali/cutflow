import {
  isDeviceLocalUri,
  type CreateProjectRequest,
  type UpsertExportConfigRequest,
} from '@cutflow/contracts';

import type { Clip, Project } from '@/types/project';
import { buildExportFilename } from '@/utils/project-operations';

export function toRemoteProjectPayload(project: Project): CreateProjectRequest {
  return {
    id: project.id,
    name: project.name,
    aspectRatio: project.aspectRatio ?? project.exportConfig?.ratio ?? '9:16',
  };
}

export function toRemoteAssetMetadata(clip: Clip) {
  const storageRef = clip.uri && !isDeviceLocalUri(clip.uri) ? clip.uri : null;
  return {
    originalFilename: clip.name,
    mimeType: clip.mimeType ?? (clip.kind === 'image' ? 'image/jpeg' : 'video/mp4'),
    fileSize: clip.fileSize ?? 0,
    durationMs: Math.max(0, Math.round(clip.sourceDuration ?? clip.duration)),
    width: clip.width ?? null,
    height: clip.height ?? null,
    storageRef,
  };
}

export function toRemoteExportConfigPayload(project: Project): UpsertExportConfigRequest | null {
  if (!project.exportConfig) return null;
  const format = project.exportConfig.fileType.toUpperCase() === 'MOV' ? 'MOV' : 'MP4';
  return {
    resolution: project.exportConfig.resolution,
    format,
    frameRate: project.exportConfig.frameRate,
    quality: project.exportConfig.quality ?? 'High',
    outputFilename:
      project.exportConfig.filename?.trim() || buildExportFilename(project.name, format),
  };
}
