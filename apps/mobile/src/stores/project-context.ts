import { createContext } from 'react';

import type { useProjectState } from '@/hooks/use-project-state';

export const ProjectContext = createContext<ReturnType<typeof useProjectState> | null>(null);
