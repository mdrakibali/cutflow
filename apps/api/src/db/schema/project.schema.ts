import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { user } from './auth.schema';
import { PROJECT_STATUSES } from './enums';

export const projects = sqliteTable(
  'projects',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    aspectRatio: text('aspect_ratio').notNull().default('9:16'),
    status: text('status', { enum: PROJECT_STATUSES }).notNull().default('draft'),
    revision: integer('revision').notNull().default(1),
    isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('projects_owner_updated_idx').on(table.ownerId, table.updatedAt)],
);
