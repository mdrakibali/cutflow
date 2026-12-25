export const DATABASE_MIGRATIONS = ['0001_initial_schema.sql'] as const;

export type {
  UserRow,
  ProjectRow,
  MediaAssetRow,
  ClipRow,
  CaptionRow,
  ExportConfigRow,
} from './schema';
