ALTER TABLE `ai_analyses` ADD `fallback_model_id` text;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `audio_object_key` text;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `audio_job_id` text REFERENCES processing_jobs(id);--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `idempotency_key` text;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `attempt_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `max_attempts` integer DEFAULT 3 NOT NULL;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `input_tokens` integer;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `output_tokens` integer;--> statement-breakpoint
ALTER TABLE `ai_analyses` ADD `error_code` text;--> statement-breakpoint
CREATE UNIQUE INDEX `ai_analyses_idempotency_key_uidx` ON `ai_analyses` (`idempotency_key`);