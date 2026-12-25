import type { ImageSourcePropType } from 'react-native';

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
import type { Project } from '@/types/project';

export type ProjectActionsSheetProps = {
  project: Project;
  reference: boolean;
  onClose: () => void;
  onOpen: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
};
