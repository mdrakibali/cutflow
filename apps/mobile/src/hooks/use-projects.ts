import { useContext } from 'react';

import { ProjectContext } from '@/stores/project-context';

export function useProjects() {
  const state = useContext(ProjectContext);
  if (!state) throw new Error('ProjectProvider is missing');
  return state;
}
