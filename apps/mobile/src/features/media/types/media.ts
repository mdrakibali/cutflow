import type { FILTERS } from '@/features/media/constants/media-filters';
import type { Clip, ClipRole } from '@/types/project';

export type Filter = (typeof FILTERS)[number];
export type Resolution = '1080p' | '720p';
export type MediaImportSheetProps = {
  onChoose: (filter: Filter) => void;
  onClose: () => void;
};
export type ClipActionsSheetProps = {
  clip: Clip;
  onClose: () => void;
  onRoleChange: (role: ClipRole) => void;
  onRename: (name: string) => void;
  onRemove: () => void;
};
