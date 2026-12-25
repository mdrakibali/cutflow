# Database schema

Cutflow uses PostgreSQL (target: Neon) for persistent application metadata. Video binaries are **never** stored in PostgreSQL; only metadata and object-storage references (`storage_ref`) belong in database tables.

The versioned SQL migration lives in `packages/database/migrations/0001_initial_schema.sql`, with matching TypeScript row types in `packages/database/src/schema.ts`.

## Tables & relationships

| Table            | Purpose                                      | Key constraints                                                                                      |
| ---------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `users`          | Account identity and status                  | `email` UNIQUE; status CHECK (`active`, `suspended`, `deleted`)                                      |
| `projects`       | User-owned video projects                    | FK `owner_id -> users(id) ON DELETE CASCADE`; `revision >= 1`; indexed `(owner_id, updated_at DESC)` |
| `media_assets`   | Imported/uploaded media metadata (no bytes)  | FK `owner_id`, `project_id ON DELETE CASCADE`; `file_size >= 0`; `duration_ms >= 0`                  |
| `clips`          | Ordered non-destructive timeline clip ranges | FK `project_id ON DELETE CASCADE`, `source_asset_id ON DELETE RESTRICT`; `end_ms > start_ms >= 0`    |
| `captions`       | Manual caption segments & styles             | FK `project_id ON DELETE CASCADE`, optional `clip_id ON DELETE SET NULL`; `end_ms > start_ms >= 0`   |
| `export_configs` | Per-project export preferences               | UNIQUE FK `project_id -> projects(id) ON DELETE CASCADE`                                             |

## Applying migrations

Once `DATABASE_URL` is provisioned in your environment (never commit credentials):

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f packages/database/migrations/0001_initial_schema.sql
```

Always test migrations against a clean development or test database before applying to production.
