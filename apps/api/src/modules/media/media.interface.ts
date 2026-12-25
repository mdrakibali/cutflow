import type { ASSET_STATUSES } from '../../db/schema/enums';

export type AssetStatus = (typeof ASSET_STATUSES)[number];

export interface MediaAssetEntity {
  id: string;
  ownerId: string;
  projectId: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  durationMs: number;
  width: number | null;
  height: number | null;
  storageRef: string | null;
  status: AssetStatus;
  createdAt: Date;
}
