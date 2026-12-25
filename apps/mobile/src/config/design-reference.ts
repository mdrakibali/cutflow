import { useLocalSearchParams } from 'expo-router';

import type { Clip, Project } from '@/stores/project-store';

export function useDesignReference() {
  const { reference } = useLocalSearchParams<{ reference?: string }>();
  return __DEV__ && reference === 'v3';
}

export const referenceClips: Clip[] = [
  { id: 'main', name: 'Main take', duration: 102_000, role: 'Main' },
  { id: 'retake', name: 'Retake 02', duration: 38_000, role: 'Retake' },
  { id: 'desk', name: 'Desk B-roll', duration: 21_000, role: 'Keep' },
];

export const referenceProject: Project = {
  id: 'reference',
  name: 'How AI works',
  clips: referenceClips,
};
