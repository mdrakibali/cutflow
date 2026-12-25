import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  Caption,
  CaptionStyle,
  Clip,
  ExportOptions,
  Project,
  ProjectSnapshot,
} from '@/types/project';
import { PROJECT_SCHEMA_VERSION } from '@/utils/project-operations';

const projectsKey = '@cutflow/projects-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExportOptions(value: unknown): value is ExportOptions {
  return (
    isRecord(value) &&
    typeof value.resolution === 'string' &&
    typeof value.ratio === 'string' &&
    typeof value.frameRate === 'string' &&
    typeof value.fileType === 'string' &&
    (value.mode === 'On-device' || value.mode === 'Cloud')
  );
}

function isClip(value: unknown): value is Clip {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.duration === 'number' &&
    Number.isFinite(value.duration) &&
    (value.role === 'Main' || value.role === 'Retake' || value.role === 'Keep')
  );
}

function isCaption(value: unknown): value is Caption {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.timestamp === 'string' &&
    typeof value.text === 'string'
  );
}

function isCaptionStyle(value: unknown): value is CaptionStyle {
  return value === 'Clean' || value === 'Highlight' || value === 'Bold';
}

function isProject(value: unknown): value is Project {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    !Array.isArray(value.clips) ||
    !value.clips.every(isClip)
  ) {
    return false;
  }
  if (
    value.captions !== undefined &&
    (!Array.isArray(value.captions) || !value.captions.every(isCaption))
  ) {
    return false;
  }
  if (value.captionStyle !== undefined && !isCaptionStyle(value.captionStyle)) {
    return false;
  }
  if (value.exportConfig !== undefined && !isExportOptions(value.exportConfig)) {
    return false;
  }
  return true;
}

export async function loadProjectsSnapshot(): Promise<ProjectSnapshot> {
  const raw = await AsyncStorage.getItem(projectsKey);
  if (!raw) {
    return { schemaVersion: PROJECT_SCHEMA_VERSION, projects: [] };
  }
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed) || !Array.isArray(parsed.projects)) {
    return { schemaVersion: PROJECT_SCHEMA_VERSION, projects: [] };
  }
  const projects = parsed.projects.filter(isProject);
  const activeId = typeof parsed.activeId === 'string' ? parsed.activeId : undefined;
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    projects,
    activeId: projects.some((project) => project.id === activeId) ? activeId : undefined,
  };
}

export function persistProjectsSnapshot(snapshot: ProjectSnapshot) {
  return AsyncStorage.setItem(projectsKey, JSON.stringify(snapshot));
}
