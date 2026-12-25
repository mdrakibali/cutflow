import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { user } from './auth.schema';
import { clips } from './clip.schema';
import { JOB_STATUSES, JOB_TYPES } from './enums';
import { mediaAssets } from './media.schema';
import { projects } from './project.schema';

export const processingJobs = sqliteTable(
  'processing_jobs',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    sourceAssetId: text('source_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    targetClipId: text('target_clip_id').references(() => clips.id, { onDelete: 'set null' }),
    jobType: text('job_type', { enum: JOB_TYPES }).notNull(),
    configJson: text('config_json').notNull().default('{}'),
    status: text('status', { enum: JOB_STATUSES }).notNull().default('QUEUED'),
    progress: integer('progress').notNull().default(0),
    attemptCount: integer('attempt_count').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(3),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    outputObjectKey: text('output_object_key'),
    errorCode: text('error_code'),
    errorMessage: text('error_message'),
    startedAt: integer('started_at', { mode: 'timestamp_ms' }),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('processing_jobs_project_idx').on(table.projectId, table.createdAt),
    index('processing_jobs_owner_status_idx').on(table.ownerId, table.status),
  ],
);

export const processingJobAttempts = sqliteTable(
  'processing_job_attempts',
  {
    id: text('id').primaryKey(),
    jobId: text('job_id')
      .notNull()
      .references(() => processingJobs.id, { onDelete: 'cascade' }),
    attemptNumber: integer('attempt_number').notNull(),
    status: text('status', { enum: JOB_STATUSES }).notNull(),
    errorMessage: text('error_message'),
    startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
    finishedAt: integer('finished_at', { mode: 'timestamp_ms' }),
  },
  (table) => [
    uniqueIndex('processing_job_attempts_job_num_uidx').on(table.jobId, table.attemptNumber),
  ],
);
