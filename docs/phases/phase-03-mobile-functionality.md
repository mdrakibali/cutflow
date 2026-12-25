# Phase 03 — Mobile functionality & local project management

Phase 03 moves Cutflow's mobile app from in-memory session state to persistent local project metadata, validated media imports, clip management, manual caption editing, and per-project export configuration while preserving the approved Aurora Light design.

## Git consolidation

Before Phase 03 changes started, the existing development branch `refactor/mobile-surface-borders` (including the Phase 02.2 surface-border, overlay, and accessibility commits) was merged into `main` (`8855a45`), verified with `npm run check` and `npm run format:check`, pushed to `origin/main`, and deleted from both local and remote repositories. All Phase 03 work lives directly on `main`.

## Scope delivered

### Local project management & persistence

- Extended mobile types in `apps/mobile/src/types/project.ts` with `ProjectStatus`, `ProjectSort`, `ExportQuality`, `ProjectSnapshot`, schema versioning (`schemaVersion`), timestamps (`createdAt`, `updatedAt`), `aspectRatio`, `thumbnailUri`, `captions`, `captionStyle`, `exportConfig`, and clip metadata (`sourceDuration`, `trimStart`, `trimEnd`, `fileSize`, `mimeType`, `width`, `height`).
- Added `apps/mobile/src/services/project-storage.ts` backed by `@react-native-async-storage/async-storage` (`@cutflow/projects-v1`) with strict runtime type guards narrowing `unknown` JSON. Raw video bytes and base64 media payloads are never stored in AsyncStorage—only metadata and URI references.
- Updated `apps/mobile/src/hooks/use-project-state.ts` so `captions`, `captionStyle`, and `exportConfig` live directly on each `Project` record (single source of truth), persisted on every mutation, with inline `storageError` reporting.
- Added pure helpers in `apps/mobile/src/utils/project-operations.ts` for project creation, duplication (fresh IDs for project, clips, and captions), search and sort (`updated`, `created`, `name`, `duration`), relative date formatting, clip time-range validation, and sanitized export filenames.
- Updated `apps/mobile/src/app/studio.tsx` with search, sort (`ChoiceSheet`), project duplication (`ProjectActionsSheet`), real relative modification dates, image thumbnails, and inline storage error feedback while preserving the approved layout. Extracted `StudioEmptyState` and `StudioRecentList` to stay within the 250-line budget.

### Media import & validation

- Added `apps/mobile/src/utils/media-validation.ts` to validate file references, supported video/image MIME types and extensions, and the 2 GB local size guard.
- Updated `apps/mobile/src/features/media/services/device-library.ts` to explicitly request media library permissions on native platforms, extract available metadata (`duration`, `sourceDuration`, `fileSize`, `mimeType`, `width`, `height`), and report rejected assets cleanly in `use-gallery.ts`.

### Clip editing & caption editing

- Added `apps/mobile/src/features/media/components/clip-actions-sheet.tsx` and `apps/mobile/src/features/media/hooks/use-clip-order.ts` so `clip-order.tsx` supports clip role selection, clip renaming, clip removal with `ConfirmationDialog`, reordering, and accurate trimmed-duration calculation via `effectiveClipDuration`.
- Added `apps/mobile/src/utils/caption-utils.ts` and updated `apps/mobile/src/app/captions.tsx` (with extracted `CaptionPreview`) for manual caption creation, editing, deletion, timestamp formatting/parsing helpers, and ordered persistence.

### Export configuration & demo cleanup

- Added `Quality` (`Standard`, `High`) to `apps/mobile/src/features/export/constants/export-options.ts` and persisted per-project export settings (`resolution`, `ratio`, `frameRate`, `fileType`, `quality`, `mode`, `filename`) in `apps/mobile/src/app/export-settings.tsx`.
- Replaced hardcoded `How AI works` output filenames in `apps/mobile/src/app/export.tsx` and `apps/mobile/src/app/share.tsx` with `buildExportFilename(...)` derived from the project name.
- Kept truthful inline notices for unimplemented server/native rendering, sharing, AI analysis, and model comparisons.

## Limitations & Phase 04 boundaries

- No backend sync, authentication, R2 uploads, Cloudflare Queues/Workflows, FFmpeg rendering, AI clip detection, or automatic transcription were added in Phase 03.
- Native Android/iOS runtime verification requires a physical device or AVD/iOS Simulator (not available on this Linux host).
- `captions.tsx` discard confirmation (`usePreventRemove`) still merits manual verification on native Android/iOS builds.
- Next recommended phase (Phase 04): real backend project sync and media upload contracts, asynchronous processing/rendering pipeline, and native device testing of camera/picker/video playback lifecycles.
