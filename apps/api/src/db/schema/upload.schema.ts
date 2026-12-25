import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { user } from './auth.schema';
import { UPLOAD_MODES, UPLOAD_STATUSES } from './enums';
import { mediaAssets } from './media.schema';
import { projects } from './project.schema';

export const uploadSessions = sqliteTable(
  'upload_sessions',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    assetId: text('asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    objectKey: text('object_key').notNull().unique(),
    uploadMode: text('upload_mode', { enum: UPLOAD_MODES }).notNull(),
    multipartUploadId: text('multipart_upload_id'),
    originalFilename: text('original_filename').notNull(),
    mimeType: text('mime_type').notNull(),
    expectedFileSize: integer('expected_file_size').notNull(),
    partSize: integer('part_size').notNull(),
    status: text('status', { enum: UPLOAD_STATUSES }).notNull().default('PENDING'),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('upload_sessions_owner_status_idx').on(table.ownerId, table.status),
    index('upload_sessions_project_idx').on(table.projectId, table.createdAt),
  ],
);

export const uploadParts = sqliteTable(
  'upload_parts',
  {
    id: text('id').primaryKey(),
    uploadSessionId: text('upload_session_id')
      .notNull()
      .references(() => uploadSessions.id, { onDelete: 'cascade' }),
    partNumber: integer('part_number').notNull(),
    etag: text('etag').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    uniqueIndex('upload_parts_session_number_uidx').on(table.uploadSessionId, table.partNumber),
  ],
);
