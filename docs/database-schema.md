# Database schema (Cloudflare D1)

Cutflow uses **Cloudflare D1** (SQLite at the edge) with **Drizzle ORM (`drizzle-orm/d1`)**. Video binaries are never stored in D1—only metadata and storage references (`storage_ref`).

Schemas live in `apps/api/src/db/schema/` and versioned SQL migrations are generated into `apps/api/drizzle/` via `drizzle-kit generate` (`dialect: 'sqlite'`).

## Tables

| Table            | Purpose                                    | Notes                                                  |
| ---------------- | ------------------------------------------ | ------------------------------------------------------ |
| `user`           | Better Auth-compatible user accounts       | Text UUID PK, unique `email`                           |
| `session`        | Better Auth-compatible sessions            | FK `user_id -> user.id ON DELETE CASCADE`              |
| `account`        | Better Auth-compatible OAuth/auth accounts | FK `user_id -> user.id ON DELETE CASCADE`              |
| `verification`   | Better Auth verification records           | Text PK                                                |
| `projects`       | User-owned video projects                  | FK `owner_id`, `revision`, soft delete `is_deleted`    |
| `media_assets`   | Media metadata only (no binaries)          | FK `owner_id`, `project_id`, `storage_ref`, `status`   |
| `clips`          | Non-destructive clip ranges                | FK `project_id`, `source_asset_id ON DELETE RESTRICT`  |
| `captions`       | Manual caption segments                    | FK `project_id`, optional `clip_id ON DELETE SET NULL` |
| `export_configs` | Per-project export preferences             | UNIQUE FK `project_id`                                 |

## Migration commands

```bash
# Generate SQLite migration from Drizzle schemas
cd apps/api && npx drizzle-kit generate

# Apply locally via Wrangler (after configuring D1 database_id)
cd apps/api && npx wrangler d1 migrations apply cutflow-db --local
```
