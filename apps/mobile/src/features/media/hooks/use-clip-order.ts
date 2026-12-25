import { useState } from 'react';

import { REFERENCE_CLIPS, REFERENCE_PROJECT } from '@/data/reference-project';
import { useProjects } from '@/hooks/use-projects';
import type { Clip, ClipRole } from '@/types/project';

export function useClipOrder(reference: boolean) {
  const { active, updateProject } = useProjects();
  const [referenceOrder, setReferenceOrder] = useState(REFERENCE_CLIPS);
  const project = reference ? REFERENCE_PROJECT : active;
  const clips = reference ? referenceOrder : (active?.clips ?? []);

  function changeClips(next: Clip[]) {
    if (reference) setReferenceOrder(next);
    else if (active) updateProject({ ...active, clips: next });
  }

  function setRole(id: string, role: ClipRole) {
    changeClips(
      clips.map((clip) => {
        if (clip.id === id) return { ...clip, role };
        if (role === 'Main' && clip.role === 'Main') return { ...clip, role: 'Retake' };
        return clip;
      }),
    );
  }

  function renameClip(id: string, name: string) {
    changeClips(clips.map((clip) => (clip.id === id ? { ...clip, name } : clip)));
  }

  function removeClip(id: string) {
    const remaining = clips.filter((clip) => clip.id !== id);
    if (remaining.length && !remaining.some((clip) => clip.role === 'Main') && remaining[0]) {
      remaining[0] = { ...remaining[0], role: 'Main' };
    }
    changeClips(remaining);
  }

  function move(index: number, delta: number) {
    const other = index + delta;
    if (other < 0 || other >= clips.length) return;
    const next = [...clips];
    const item = next.splice(index, 1)[0];
    if (!item) return;
    next.splice(other, 0, item);
    changeClips(next);
  }

  return { project, clips, setRole, renameClip, removeClip, move };
}
