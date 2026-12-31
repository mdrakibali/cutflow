import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { ANALYSIS_STAGES, HIGHLIGHT_STATUSES, TRANSCRIPT_STATUSES } from './enums';
import { mediaAssets } from './media.schema';
import { processingJobs } from './job.schema';
import { projects } from './project.schema';
import { user } from './auth.schema';

export const transcripts = sqliteTable(
  'transcripts',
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
    language: text('language').notNull().default('auto'),
    modelId: text('model_id').notNull(),
    status: text('status', { enum: TRANSCRIPT_STATUSES }).notNull().default('PENDING'),
    artifactObjectKey: text('artifact_object_key'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('transcripts_asset_idx').on(table.sourceAssetId, table.createdAt)],
);

export const transcriptSegments = sqliteTable(
  'transcript_segments',
  {
    id: text('id').primaryKey(),
    transcriptId: text('transcript_id')
      .notNull()
      .references(() => transcripts.id, { onDelete: 'cascade' }),
    startMs: integer('start_ms').notNull(),
    endMs: integer('end_ms').notNull(),
    text: text('text').notNull(),
    speaker: text('speaker'),
    confidence: integer('confidence'),
    segmentOrder: integer('segment_order').notNull(),
  },
  (table) => [index('transcript_segments_order_idx').on(table.transcriptId, table.segmentOrder)],
);

export const aiAnalyses = sqliteTable(
  'ai_analyses',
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
    transcriptId: text('transcript_id').references(() => transcripts.id, { onDelete: 'set null' }),
    stage: text('stage', { enum: ANALYSIS_STAGES }).notNull().default('PREPARING_MEDIA'),
    modelId: text('model_id').notNull(),
    fallbackModelId: text('fallback_model_id'),
    promptVersion: text('prompt_version').notNull(),
    preferencesJson: text('preferences_json').notNull().default('{}'),
    audioObjectKey: text('audio_object_key'),
    audioJobId: text('audio_job_id').references(() => processingJobs.id, { onDelete: 'set null' }),
    idempotencyKey: text('idempotency_key'),
    attemptCount: integer('attempt_count').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(3),
    inputTokens: integer('input_tokens'),
    outputTokens: integer('output_tokens'),
    errorCode: text('error_code'),
    errorMessage: text('error_message'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('ai_analyses_project_idx').on(table.projectId, table.createdAt),
    uniqueIndex('ai_analyses_idempotency_key_uidx').on(table.idempotencyKey),
  ],
);

export const highlightSuggestions = sqliteTable(
  'highlight_suggestions',
  {
    id: text('id').primaryKey(),
    analysisId: text('analysis_id')
      .notNull()
      .references(() => aiAnalyses.id, { onDelete: 'cascade' }),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    sourceAssetId: text('source_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    reason: text('reason').notNull(),
    topic: text('topic').notNull().default('General'),
    startMs: integer('start_ms').notNull(),
    endMs: integer('end_ms').notNull(),
    score: integer('score').notNull(),
    scoreBreakdownJson: text('score_breakdown_json').notNull(),
    modelId: text('model_id').notNull(),
    promptVersion: text('prompt_version').notNull(),
    status: text('status', { enum: HIGHLIGHT_STATUSES }).notNull().default('SUGGESTED'),
    processingJobId: text('processing_job_id').references(() => processingJobs.id, {
      onDelete: 'set null',
    }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('highlight_suggestions_analysis_idx').on(table.analysisId, table.score),
    index('highlight_suggestions_project_idx').on(table.projectId, table.status),
  ],
);
