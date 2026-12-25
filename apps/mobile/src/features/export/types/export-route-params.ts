import type { ScreenStateParams } from '@/types/navigation';

export type ExportRouteParams = ScreenStateParams & {
  resolution?: string;
  fileType?: string;
  frameRate?: string;
  mode?: string;
};
