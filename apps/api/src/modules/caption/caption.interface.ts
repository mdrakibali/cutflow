import type { CAPTION_STYLES } from '../../db/schema/enums';

export type CaptionStyle = (typeof CAPTION_STYLES)[number];

export interface CaptionEntity {
  id: string;
  projectId: string;
  clipId: string | null;
  text: string;
  startMs: number;
  endMs: number;
  style: CaptionStyle;
  displayOrder: number;
}
