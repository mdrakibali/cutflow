import { useProjectState } from '@/hooks/use-project-state';
import { ProjectContext } from '@/stores/project-context';
import type { ChildrenProps } from '@/types/ui';

export function ProjectProvider({ children }: ChildrenProps) {
  const projectState = useProjectState();
  return <ProjectContext.Provider value={projectState}>{children}</ProjectContext.Provider>;
}
