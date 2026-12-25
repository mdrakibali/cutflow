import { useEffect, useState } from 'react';

import { DEFAULT_PREFERENCES } from '@/constants/default-preferences';
import {
  loadPreferences,
  persistPreferences,
  persistWelcome,
} from '@/services/preferences-storage';
import { loadProjectsSnapshot, persistProjectsSnapshot } from '@/services/project-storage';
import type {
  Caption,
  CaptionStyle,
  Clip,
  ExportOptions,
  Preferences,
  Project,
} from '@/types/project';
import {
  PROJECT_SCHEMA_VERSION,
  buildExportFilename,
  createLocalProject,
  duplicateLocalProject,
} from '@/utils/project-operations';

export function useProjectState() {
  const [ready, setReady] = useState(false);
  const [welcomed, setWelcomed] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string>();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [storageError, setStorageError] = useState<string>();

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      loadPreferences(
        (seen) => {
          if (mounted) setWelcomed(seen);
        },
        (value) => {
          if (mounted) setPreferences(value);
        },
      ),
      loadProjectsSnapshot(),
    ])
      .then(([, snapshot]) => {
        if (!mounted) return;
        setProjects(snapshot.projects);
        setActiveId(snapshot.activeId);
      })
      .catch(() => {
        if (mounted) {
          setStorageError('Saved projects could not be loaded on this device.');
        }
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function commitProjects(next: Project[], nextActiveId?: string) {
    setProjects(next);
    setActiveId(nextActiveId);
    setStorageError(undefined);
    void persistProjectsSnapshot({
      schemaVersion: PROJECT_SCHEMA_VERSION,
      projects: next,
      activeId: nextActiveId,
    }).catch(() => {
      setStorageError('Project changes could not be saved locally.');
    });
  }

  function completeWelcome() {
    setWelcomed(true);
    void persistWelcome().catch(() => undefined);
  }

  function selectProject(id: string) {
    commitProjects(projects, id);
  }

  function createProject(clips: Clip[]) {
    if (clips.length === 0) return;
    const project = createLocalProject(clips, preferences.export);
    commitProjects([project, ...projects], project.id);
  }

  function duplicateProject(id: string) {
    const source = projects.find((project) => project.id === id);
    if (!source) return;
    const copy = duplicateLocalProject(source);
    commitProjects([copy, ...projects], copy.id);
  }

  function updateProject(project: Project) {
    const updated: Project = {
      ...project,
      schemaVersion: PROJECT_SCHEMA_VERSION,
      updatedAt: Date.now(),
      thumbnailUri:
        project.thumbnailUri ?? project.clips.find((clip) => clip.kind === 'image')?.uri,
    };
    commitProjects(
      projects.map((item) => (item.id === updated.id ? updated : item)),
      activeId,
    );
  }

  function renameProject(id: string, name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const now = Date.now();
    commitProjects(
      projects.map((item) =>
        item.id === id
          ? {
              ...item,
              name: trimmed,
              updatedAt: now,
              exportConfig: item.exportConfig
                ? {
                    ...item.exportConfig,
                    filename: buildExportFilename(trimmed, item.exportConfig.fileType),
                  }
                : undefined,
            }
          : item,
      ),
      activeId,
    );
  }

  function deleteProject(id: string) {
    const remaining = projects.filter((item) => item.id !== id);
    const nextActive = activeId === id ? undefined : activeId;
    commitProjects(remaining, nextActive);
  }

  function updatePreferences(next: Preferences) {
    setPreferences(next);
    void persistPreferences(next).catch(() => undefined);
  }

  function saveCaptions(items: Caption[], style: CaptionStyle) {
    if (!activeId) return;
    const now = Date.now();
    commitProjects(
      projects.map((item) =>
        item.id === activeId
          ? { ...item, captions: items, captionStyle: style, updatedAt: now }
          : item,
      ),
      activeId,
    );
  }

  function saveProjectExportConfig(exportConfig: ExportOptions) {
    if (!activeId) return;
    const now = Date.now();
    commitProjects(
      projects.map((item) =>
        item.id === activeId
          ? {
              ...item,
              aspectRatio: exportConfig.ratio,
              exportConfig: {
                ...exportConfig,
                filename:
                  exportConfig.filename?.trim() ||
                  buildExportFilename(item.name, exportConfig.fileType),
              },
              updatedAt: now,
            }
          : item,
      ),
      activeId,
    );
  }

  const active = projects.find((project) => project.id === activeId);

  return {
    ready,
    welcomed,
    storageError,
    completeWelcome,
    projects,
    active,
    selectProject,
    createProject,
    duplicateProject,
    updateProject,
    renameProject,
    deleteProject,
    preferences,
    updatePreferences,
    saveCaptions,
    saveProjectExportConfig,
    currentCaptions: active?.captions,
    currentCaptionStyle: active?.captionStyle,
  };
}
