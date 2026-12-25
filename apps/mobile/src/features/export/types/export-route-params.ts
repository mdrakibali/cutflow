import type { ScreenStateParams } from '@/types/navigation';

export type ExportRouteParams = ScreenStateParams & {
  resolution?: string;
  fileType?: string;
  mode?: string;
};
