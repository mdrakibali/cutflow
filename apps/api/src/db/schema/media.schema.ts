import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { user } from './auth.schema';
import { ASSET_STATUSES } from './enums';
import { projects } from './project.schema';

export const mediaAssets = sqliteTable(
  'media_assets',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    originalFilename: text('original_filename').notNull(),
    mimeType: text('mime_type').notNull(),
    fileSize: integer('file_size').notNull(),
    durationMs: integer('duration_ms').notNull().default(0),
    width: integer('width'),
    height: integer('height'),
    storageRef: text('storage_ref'),
    status: text('status', { enum: ASSET_STATUSES }).notNull().default('pending_upload'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('media_assets_project_idx').on(table.projectId, table.createdAt)],
);
