import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { EXPORT_FORMATS, EXPORT_QUALITIES } from './enums';
import { projects } from './project.schema';

export const exportConfigs = sqliteTable('export_configs', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .unique()
    .references(() => projects.id, { onDelete: 'cascade' }),
  resolution: text('resolution').notNull().default('1080p'),
  format: text('format', { enum: EXPORT_FORMATS }).notNull().default('MP4'),
  frameRate: text('frame_rate').notNull().default('30 fps'),
  quality: text('quality', { enum: EXPORT_QUALITIES }).notNull().default('High'),
  outputFilename: text('output_filename').notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
});
