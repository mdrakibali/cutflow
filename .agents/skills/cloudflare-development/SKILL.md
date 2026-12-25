---
name: cloudflare-development
description: Change or review Cutflow Wrangler settings, Cloudflare Worker runtime bindings, secrets, or approved asynchronous media infrastructure.
---

# Cutflow Cloudflare development

Read the backend and security rules and the infrastructure roadmap in `docs/architecture.md`. Verify runtime compatibility against Wrangler's configured compatibility date and flags. Model active bindings in `WorkerBindings` and put example values or proposed names in the appropriate docs.

Default to Wrangler's local runtime and local test fixtures. Run the dry-run build and exercise affected behavior with local HTTP or Vitest. Cloud resource creation and deployment need explicit authorization.

For approved media work, keep routing and job orchestration in the Worker and run FFmpeg in separate compute. Define job IDs, retry semantics, and scoped storage access before integrating a queue or workflow.
