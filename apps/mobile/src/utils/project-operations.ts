import type { Clip, ExportOptions, Project, ProjectSort } from '@/types/project';
import { projectDuration } from '@/utils/project-duration';

export const PROJECT_SCHEMA_VERSION = 1;

export function createLocalProject(
  clips: readonly Clip[],
  defaultExport: ExportOptions,
  now = Date.now(),
): Project {
  const first = clips[0];
  const normalizedClips: Clip[] = clips.map((clip, index) => ({
    ...clip,
    sourceDuration: clip.sourceDuration ?? clip.duration,
    role: index === 0 ? 'Main' : clip.role,
  }));
  const name = first?.name.trim() || 'New project';
  return {
    id: `project-${now}`,
    name,
    clips: normalizedClips,
    schemaVersion: PROJECT_SCHEMA_VERSION,
    status: 'draft',
    aspectRatio: defaultExport.ratio,
    thumbnailUri: first?.kind === 'image' ? first.uri : undefined,
    createdAt: now,
    updatedAt: now,
    captions: [],
    captionStyle: 'Clean',
    exportConfig: { ...defaultExport, filename: buildExportFilename(name, defaultExport.fileType) },
  };
}

export function duplicateLocalProject(project: Project, now = Date.now()): Project {
  const copyName = `${project.name} (Copy)`.slice(0, 80);
  return {
    ...project,
    id: `project-${now}-${Math.floor(Math.random() * 1000)}`,
    name: copyName,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    clips: project.clips.map((clip, index) => ({
      ...clip,
      id: `${clip.id}-copy-${now}-${index}`,
    })),
    captions: project.captions?.map((caption, index) => ({
      ...caption,
      id: `${caption.id}-copy-${now}-${index}`,
    })),
    exportConfig: project.exportConfig
      ? {
          ...project.exportConfig,
          filename: buildExportFilename(copyName, project.exportConfig.fileType),
        }
      : undefined,
  };
}

export function filterAndSortProjects(
  projects: readonly Project[],
  query: string,
  sort: ProjectSort,
): Project[] {
  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? projects.filter(
        (project) =>
          project.name.toLowerCase().includes(normalized) ||
          project.clips.some((clip) => clip.name.toLowerCase().includes(normalized)),
      )
    : [...projects];
  return filtered.sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'duration') return projectDuration(b.clips) - projectDuration(a.clips);
    if (sort === 'created') return (b.createdAt ?? 0) - (a.createdAt ?? 0);
    return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
  });
}

export function formatRelativeDate(timestamp?: number, now = Date.now()) {
  if (!timestamp || !Number.isFinite(timestamp)) return 'Draft';
  const diffDays = Math.floor((now - timestamp) / 86_400_000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function validateClipRange(startMs: number, endMs: number, sourceDurationMs: number) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs < 0) {
    return 'Start time cannot be negative.';
  }
  if (endMs <= startMs) {
    return 'End time must be after the start time.';
  }
  if (sourceDurationMs > 0 && endMs > sourceDurationMs) {
    return 'End time cannot exceed the clip duration.';
  }
  return undefined;
}

export function buildExportFilename(projectName: string, fileType: string) {
  const ext = fileType.toUpperCase() === 'MOV' ? 'mov' : 'mp4';
  const base = projectName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'cutflow-video'}.${ext}`;
}
