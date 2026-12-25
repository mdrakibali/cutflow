import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { CLIP_ROLES } from './enums';
import { mediaAssets } from './media.schema';
import { projects } from './project.schema';

export const clips = sqliteTable(
  'clips',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    sourceAssetId: text('source_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    startMs: integer('start_ms').notNull(),
    endMs: integer('end_ms').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    role: text('role', { enum: CLIP_ROLES }).notNull().default('Retake'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('clips_project_order_idx').on(table.projectId, table.displayOrder)],
);
