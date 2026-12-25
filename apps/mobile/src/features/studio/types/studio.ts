import type { ImageSourcePropType } from 'react-native';

import type { Project } from '@/types/project';
import type { IconName } from '@/types/ui';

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
