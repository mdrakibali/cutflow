CREATE TABLE `ai_analyses` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`project_id` text NOT NULL,
	`source_asset_id` text NOT NULL,
	`transcript_id` text,
	`stage` text DEFAULT 'PREPARING_MEDIA' NOT NULL,
	`model_id` text NOT NULL,
	`prompt_version` text NOT NULL,
	`preferences_json` text DEFAULT '{}' NOT NULL,
	`error_message` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`transcript_id`) REFERENCES `transcripts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `ai_analyses_project_idx` ON `ai_analyses` (`project_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `highlight_suggestions` (
	`id` text PRIMARY KEY NOT NULL,
	`analysis_id` text NOT NULL,
	`owner_id` text NOT NULL,
	`project_id` text NOT NULL,
	`source_asset_id` text NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`reason` text NOT NULL,
	`topic` text DEFAULT 'General' NOT NULL,
	`start_ms` integer NOT NULL,
	`end_ms` integer NOT NULL,
	`score` integer NOT NULL,
	`score_breakdown_json` text NOT NULL,
	`model_id` text NOT NULL,
	`prompt_version` text NOT NULL,
	`status` text DEFAULT 'SUGGESTED' NOT NULL,
	`processing_job_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`analysis_id`) REFERENCES `ai_analyses`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`processing_job_id`) REFERENCES `processing_jobs`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `highlight_suggestions_analysis_idx` ON `highlight_suggestions` (`analysis_id`,`score`);--> statement-breakpoint
CREATE INDEX `highlight_suggestions_project_idx` ON `highlight_suggestions` (`project_id`,`status`);--> statement-breakpoint
CREATE TABLE `transcript_segments` (
	`id` text PRIMARY KEY NOT NULL,
	`transcript_id` text NOT NULL,
	`start_ms` integer NOT NULL,
	`end_ms` integer NOT NULL,
	`text` text NOT NULL,
	`speaker` text,
	`confidence` integer,
	`segment_order` integer NOT NULL,
	FOREIGN KEY (`transcript_id`) REFERENCES `transcripts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `transcript_segments_order_idx` ON `transcript_segments` (`transcript_id`,`segment_order`);--> statement-breakpoint
CREATE TABLE `transcripts` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`project_id` text NOT NULL,
	`source_asset_id` text NOT NULL,
	`language` text DEFAULT 'auto' NOT NULL,
	`model_id` text NOT NULL,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`artifact_object_key` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_asset_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `transcripts_asset_idx` ON `transcripts` (`source_asset_id`,`created_at`);