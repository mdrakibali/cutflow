import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

export type ClipRole = 'Main' | 'Retake' | 'Keep';
export type Clip = {
  id: string;
  uri?: string;
  kind?: 'image' | 'video';
  name: string;
  duration: number;
  role: ClipRole;
};
export type Project = { id: string; name: string; clips: Clip[] };
export type CaptionStyle = 'Clean' | 'Highlight' | 'Bold';
export type Caption = { id: string; timestamp: string; text: string };
export type ExportOptions = {
  resolution: string;
  ratio: string;
  frameRate: string;
  fileType: string;
  mode: 'On-device' | 'Cloud';
};

const welcomeKey = '@cutflow/welcome-seen';
const preferencesKey = '@cutflow/preferences';

const defaultExport: ExportOptions = {
  resolution: '1080p',
  ratio: '9:16',
  frameRate: '30 fps',
  fileType: 'MP4',
  mode: 'On-device',
};

type Preferences = { language: string; captions: string; export: ExportOptions };
const defaultPreferences: Preferences = {
  language: 'English',
  captions: 'Auto',
  export: defaultExport,
};

function isPreferences(value: unknown): value is Preferences {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('export' in value) ||
    !('language' in value) ||
    !('captions' in value)
  )
    return false;
  const output = value.export;
  return (
    typeof value.language === 'string' &&
    typeof value.captions === 'string' &&
    typeof output === 'object' &&
    output !== null &&
    'resolution' in output &&
    typeof output.resolution === 'string' &&
    'ratio' in output &&
    typeof output.ratio === 'string' &&
    'frameRate' in output &&
    typeof output.frameRate === 'string' &&
    'fileType' in output &&
    typeof output.fileType === 'string' &&
    'mode' in output &&
    (output.mode === 'On-device' || output.mode === 'Cloud')
  );
}

function useProjectState() {
  const [ready, setReady] = useState(false);
  const [welcomed, setWelcomed] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string>();
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [captions, setCaptions] = useState<Record<string, Caption[]>>({});
  const [captionStyles, setCaptionStyles] = useState<Record<string, CaptionStyle>>({});

  useEffect(() => {
    let active = true;
    void AsyncStorage.multiGet([welcomeKey, preferencesKey])
      .then((entries) => {
        if (!active) return;
        const saved = new Map(entries);
        setWelcomed(saved.get(welcomeKey) === 'yes');
        const raw = saved.get(preferencesKey);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isPreferences(parsed)) setPreferences(parsed);
        }
      })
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
    void AsyncStorage.setItem(welcomeKey, 'yes').catch(() => undefined);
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

  function updatePreferences(next: Preferences) {
    setPreferences(next);
    void AsyncStorage.setItem(preferencesKey, JSON.stringify(next)).catch(() => undefined);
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
    preferences,
    updatePreferences,
    saveCaptions,
    currentCaptions: activeId ? captions[activeId] : undefined,
    currentCaptionStyle: activeId ? captionStyles[activeId] : undefined,
  };
}

const ProjectContext = createContext<ReturnType<typeof useProjectState> | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const projectState = useProjectState();
  return <ProjectContext.Provider value={projectState}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const state = useContext(ProjectContext);
  if (!state) throw new Error('ProjectProvider is missing');
  return state;
}

export function durationLabel(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function projectDuration(clips: readonly Clip[]) {
  return clips.reduce((total, clip) => total + clip.duration, 0);
}
