import { useEffect, useState } from 'react';

import { DEFAULT_PREFERENCES } from '@/constants/default-preferences';
import {
  loadPreferences,
  persistPreferences,
  persistWelcome,
} from '@/services/preferences-storage';
import type { Caption, CaptionStyle, Clip, Preferences, Project } from '@/types/project';

export function useProjectState() {
  const [ready, setReady] = useState(false);
  const [welcomed, setWelcomed] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string>();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [captions, setCaptions] = useState<Record<string, Caption[]>>({});
  const [captionStyles, setCaptionStyles] = useState<Record<string, CaptionStyle>>({});

  useEffect(() => {
    let active = true;
    void loadPreferences(
      (seen) => {
        if (active) setWelcomed(seen);
      },
      (value) => {
        if (active) setPreferences(value);
      },
    )
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function completeWelcome() {
    setWelcomed(true);
    void persistWelcome().catch(() => undefined);
  }

  function createProject(clips: Clip[]) {
    if (clips.length === 0) return;
    const id = `project-${Date.now()}`;
    const name = clips[0]?.name || 'New project';
    setProjects((current) => [
      {
        id,
        name,
        clips: clips.map((clip, index) => ({ ...clip, role: index === 0 ? 'Main' : clip.role })),
      },
      ...current,
    ]);
    setActiveId(id);
  }

  function updateProject(project: Project) {
    setProjects((current) => current.map((item) => (item.id === project.id ? project : item)));
  }

  function renameProject(id: string, name: string) {
    setProjects((current) => current.map((item) => (item.id === id ? { ...item, name } : item)));
  }

  function deleteProject(id: string) {
    setProjects((current) => current.filter((item) => item.id !== id));
    setActiveId((current) => (current === id ? undefined : current));
    setCaptions(({ [id]: _removed, ...current }) => current);
    setCaptionStyles(({ [id]: _removed, ...current }) => current);
  }

  function updatePreferences(next: Preferences) {
    setPreferences(next);
    void persistPreferences(next).catch(() => undefined);
  }

  function saveCaptions(items: Caption[], style: CaptionStyle) {
    if (!activeId) return;
    setCaptions((current) => ({ ...current, [activeId]: items }));
    setCaptionStyles((current) => ({ ...current, [activeId]: style }));
  }

  return {
    ready,
    welcomed,
    completeWelcome,
    projects,
    active: projects.find((project) => project.id === activeId),
    selectProject: setActiveId,
    createProject,
    updateProject,
    renameProject,
    deleteProject,
    preferences,
    updatePreferences,
    saveCaptions,
    currentCaptions: activeId ? captions[activeId] : undefined,
    currentCaptionStyle: activeId ? captionStyles[activeId] : undefined,
  };
}
