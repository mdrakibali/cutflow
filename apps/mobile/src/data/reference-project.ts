import type { Clip, Project } from '@/types/project';

export const REFERENCE_CLIPS: Clip[] = [
  { id: 'main', name: 'Main take', duration: 102_000, role: 'Main' },
  { id: 'retake', name: 'Retake 02', duration: 38_000, role: 'Retake' },
  { id: 'desk', name: 'Desk B-roll', duration: 21_000, role: 'Keep' },
];

export const REFERENCE_PROJECT: Project = {
  id: 'reference',
  name: 'How AI works',
  clips: REFERENCE_CLIPS,
};
