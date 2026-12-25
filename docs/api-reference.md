# API reference

Base path: `/api/v1` (plus root `GET /health`). All JSON error responses use the standard envelope:

```json
{ "error": { "code": "BAD_REQUEST", "message": "...", "requestId": "..." } }
```

## Public endpoints

| Method | Path             | Description                             |
| ------ | ---------------- | --------------------------------------- |
| `GET`  | `/health`        | Public Worker health check (`no-store`) |
| `GET`  | `/api/v1/health` | Versioned health check (`no-store`)     |

## Protected endpoints

All routes below require a validated session (`requireAuth` middleware). User identity is derived strictly from the validated session—never from client-supplied `userId` fields. Missing or invalid auth returns `401 UNAUTHORIZED`.

### Auth

- `GET /api/v1/auth/me` — returns the authenticated user profile (`AuthMeResponse`).

### Projects

- `GET /api/v1/projects?limit=20&offset=0` — paginated list owned by the current user.
- `POST /api/v1/projects` — create project (`CreateProjectRequest`, returns `201`).
- `GET /api/v1/projects/:projectId` — fetch single owned project (`403` cross-user, `404` missing).
- `PATCH /api/v1/projects/:projectId` — update project with optional `expectedRevision` (`409 CONFLICT` on stale revision).
- `DELETE /api/v1/projects/:projectId` — delete owned project and cascading child records.

### Media metadata (no binary uploads in Phase 04)

- `GET /api/v1/projects/:projectId/assets`
- `POST /api/v1/projects/:projectId/assets` (rejects device-local `file://`, `content://`, `ph://`, `assets-library://` URIs with `400 BAD_REQUEST`)
- `PATCH /api/v1/assets/:assetId`
- `DELETE /api/v1/assets/:assetId`

### Clips

- `GET /api/v1/projects/:projectId/clips`
- `POST /api/v1/projects/:projectId/clips` (`endMs > startMs >= 0`, validates asset belongs to project)
- `PATCH /api/v1/clips/:clipId`
- `DELETE /api/v1/clips/:clipId`

### Captions

- `GET /api/v1/projects/:projectId/captions`
- `POST /api/v1/projects/:projectId/captions` (`endMs > startMs >= 0`)
- `PATCH /api/v1/captions/:captionId`
- `DELETE /api/v1/captions/:captionId`

### Export configuration

- `GET /api/v1/projects/:projectId/export-config`
- `PUT /api/v1/projects/:projectId/export-config`
