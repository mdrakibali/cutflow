import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { REFERENCE_FOOTAGE } from '@/features/media/data/reference-gallery';
import { pickMedia } from '@/features/media/services/device-library';
import type { Filter } from '@/features/media/types/media';
import { useDesignReference } from '@/hooks/use-design-reference';
import { useProjects } from '@/hooks/use-projects';
import type { ProjectEntryParams } from '@/types/navigation';
import type { Clip } from '@/types/project';

export function useGallery() {
  const router = useRouter();
  const reference = useDesignReference();
  const { mode } = useLocalSearchParams<ProjectEntryParams>();
  const { active, createProject, updateProject } = useProjects();
  const [filter, setFilter] = useState<Filter>('Videos');
  const [footage, setFootage] = useState<Clip[]>(() => (reference ? REFERENCE_FOOTAGE : []));
  const [selected, setSelected] = useState<string[]>(() =>
    reference ? REFERENCE_FOOTAGE.slice(0, 3).map(({ id }) => id) : [],
  );
  const [picking, setPicking] = useState(false);
  const selectedClips = selected.flatMap((id) => footage.filter((clip) => clip.id === id));
  const visible = footage.filter(
    (clip) =>
      filter === 'All files' ||
      (filter === 'Photos' ? clip.kind === 'image' : clip.kind !== 'image'),
  );

  async function chooseFromDevice() {
    if (picking) return;
    setPicking(true);
    try {
      const clips = await pickMedia(filter);
      if (!clips) return;
      setFootage((existing) => [
        ...new Map([...existing, ...clips].map((clip) => [clip.id, clip])).values(),
      ]);
      setSelected((ids) => [...new Set([...ids, ...clips.map((clip) => clip.id)])]);
    } catch {
      Alert.alert('Media unavailable', 'Cutflow could not open the device library. Try again.');
    } finally {
      setPicking(false);
    }
  }

  function addClips() {
    if (reference && selectedClips.every((clip) => !clip.uri)) {
      router.push({ pathname: '/clip-order', params: { reference: 'v3' } });
      return;
    }
    const localClips = selectedClips.filter((clip) => clip.uri);
    if (!localClips.length) return;
    if (mode === 'append' && active) {
      const existing = new Set(active.clips.map((clip) => clip.id));
      updateProject({
        ...active,
        clips: [...active.clips, ...localClips.filter((clip) => !existing.has(clip.id))],
      });
      router.back();
      return;
    }
    createProject(localClips);
    router.replace('/clip-order');
  }

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return {
    reference,
    filter,
    setFilter,
    selected,
    selectedClips,
    visible,
    picking,
    chooseFromDevice,
    addClips,
    toggle,
    clear: () => setSelected([]),
  };
}
