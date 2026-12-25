import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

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
  const [error, setError] = useState<string>();
  const pickingRef = useRef(false);
  const submitted = useRef(false);
  useFocusEffect(
    useCallback(() => {
      submitted.current = false;
    }, []),
  );
  const selectedClips = selected.flatMap((id) => footage.filter((clip) => clip.id === id));
  const visible = footage.filter(
    (clip) =>
      filter === 'All files' ||
      (filter === 'Photos' ? clip.kind === 'image' : clip.kind !== 'image'),
  );

  async function chooseFromDevice(choice: Filter) {
    if (pickingRef.current) return;
    pickingRef.current = true;
    setPicking(true);
    setError(undefined);
    try {
      const result = await pickMedia(choice);
      if (!result) return;
      if (result.permissionDenied) {
        setError('Allow photo and video library access in device settings to import media.');
        return;
      }
      if (result.rejected.length) {
        setError(`Skipped unsupported media: ${result.rejected[0]}`);
      }
      if (!result.clips.length) return;
      setFilter(choice);
      setFootage((existing) => [
        ...new Map([...existing, ...result.clips].map((clip) => [clip.id, clip])).values(),
      ]);
      setSelected((ids) => [...new Set([...ids, ...result.clips.map((clip) => clip.id)])]);
    } catch {
      setError('Cutflow could not open the device library. Try again.');
    } finally {
      pickingRef.current = false;
      setPicking(false);
    }
  }

  function addClips() {
    if (pickingRef.current || submitted.current || !selectedClips.length) return;
    submitted.current = true;
    if (reference && selectedClips.every((clip) => !clip.uri)) {
      router.push({ pathname: '/clip-order', params: { reference: 'v3' } });
      return;
    }
    const localClips = selectedClips.filter((clip) => clip.uri);
    if (!localClips.length) {
      submitted.current = false;
      return;
    }
    if (mode === 'append' && active) {
      const existing = new Set(active.clips.map((clip) => clip.id));
      updateProject({
        ...active,
        clips: [...active.clips, ...localClips.filter((clip) => !existing.has(clip.id))],
      });
      if (router.canGoBack()) router.back();
      else router.replace('/clip-order');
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
    error,
    chooseFromDevice,
    addClips,
    toggle,
    clear: () => setSelected([]),
  };
}
