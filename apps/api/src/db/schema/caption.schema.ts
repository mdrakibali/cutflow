import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { clips } from './clip.schema';
import { CAPTION_STYLES } from './enums';
import { projects } from './project.schema';

export const captions = sqliteTable(
  'captions',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    clipId: text('clip_id').references(() => clips.id, { onDelete: 'set null' }),
    text: text('text').notNull(),
    startMs: integer('start_ms').notNull(),
    endMs: integer('end_ms').notNull(),
    style: text('style', { enum: CAPTION_STYLES }).notNull().default('Clean'),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('captions_project_order_idx').on(table.projectId, table.displayOrder)],
);
