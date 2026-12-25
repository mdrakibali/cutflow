import type { TABS } from '@/features/editor/constants/caption-options';
import type { Caption, CaptionStyle, Clip } from '@/types/project';

export type Tab = (typeof TABS)[number];

export type CaptionPreviewProps = {
  clip?: Clip;
  current?: Caption;
  preset: CaptionStyle;
  reference: boolean;
};
