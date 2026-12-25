import type { TIMELINE_TOOLS } from '@/features/editor/constants/timeline-tools';
import type { Clip } from '@/types/project';

export type TimelineTool = (typeof TIMELINE_TOOLS)[number]['label'];
export type TimelineToolbarProps = {
  activeTool: TimelineTool;
  muted: boolean;
  onToolPress: (tool: TimelineTool) => void;
};
export type TimelineTrackProps = {
  clips: readonly Clip[];
  muted: boolean;
  reference: boolean;
  selected: number;
  total: number;
  onAdd: () => void;
  onSelect: (index: number) => void;
};
