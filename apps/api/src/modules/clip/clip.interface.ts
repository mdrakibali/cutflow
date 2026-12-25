import type { CLIP_ROLES } from '../../db/schema/enums';

export type ClipRole = (typeof CLIP_ROLES)[number];

export interface ClipEntity {
  id: string;
  projectId: string;
  sourceAssetId: string;
  name: string;
  startMs: number;
  endMs: number;
  displayOrder: number;
  role: ClipRole;
  createdAt: Date;
  updatedAt: Date;
}
