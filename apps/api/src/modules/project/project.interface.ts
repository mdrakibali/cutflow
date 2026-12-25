import type { PROJECT_STATUSES } from '../../db/schema/enums';

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectEntity {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  aspectRatio: string;
  status: ProjectStatus;
  revision: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
