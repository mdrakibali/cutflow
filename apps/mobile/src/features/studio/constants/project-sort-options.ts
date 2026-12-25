import type { ProjectSortLabel } from '@/features/studio/types/studio';
import type { ProjectSort } from '@/types/project';

export const PROJECT_SORT_OPTIONS = [
  'Recently updated',
  'Newest created',
  'Name (A–Z)',
  'Longest duration',
] as const;

export const PROJECT_SORT_BY_LABEL: Record<ProjectSortLabel, ProjectSort> = {
  'Recently updated': 'updated',
  'Newest created': 'created',
  'Name (A–Z)': 'name',
  'Longest duration': 'duration',
};

export const PROJECT_LABEL_BY_SORT: Record<ProjectSort, ProjectSortLabel> = {
  updated: 'Recently updated',
  created: 'Newest created',
  name: 'Name (A–Z)',
  duration: 'Longest duration',
};
