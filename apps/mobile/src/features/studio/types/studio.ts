import type { ImageSourcePropType } from 'react-native';

import type { PROJECT_SORT_OPTIONS } from '@/features/studio/constants/project-sort-options';
import type { Project } from '@/types/project';
import type { IconName } from '@/types/ui';

export type ProjectSortLabel = (typeof PROJECT_SORT_OPTIONS)[number];

export type StudioEmptyStateProps = {
  onNewProject: () => void;
  onRecord: () => void;
};

export type StudioRecentListProps = {
  items: readonly Project[];
  isReference: boolean;
  viewAll: boolean;
  onOpenProject: (id: string) => void;
};

export type StudioActionProps = {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress: () => void;
};

export type StudioTabProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
};

export type RecentProjectProps = {
  name: string;
  time: string;
  date: string;
  source?: ImageSourcePropType;
  onPress: () => void;
};

export type ProjectActionsSheetProps = {
  project: Project;
  reference: boolean;
  onClose: () => void;
  onOpen: () => void;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
};
