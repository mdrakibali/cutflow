# Processing API reference

All endpoints require Bearer session authentication (`401 UNAUTHORIZED` otherwise) and enforce project/job ownership.

| Method | Path                                | Description                                                                                 |
| ------ | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `POST` | `/api/v1/projects/{projectId}/jobs` | Queue an allowlisted job (`probe`, `thumbnail`, `trim`, `transcode`) with `idempotencyKey`. |
| `GET`  | `/api/v1/projects/{projectId}/jobs` | List processing jobs for a project.                                                         |
| `GET`  | `/api/v1/jobs/{jobId}`              | Retrieve job status, progress, attempts, and errors.                                        |
| `POST` | `/api/v1/jobs/{jobId}/cancel`       | Cancel a queued job or mark running job `CANCEL_REQUESTED`.                                 |
| `POST` | `/api/v1/jobs/{jobId}/retry`        | Re-queue a `FAILED` or `CANCELLED` job within retry limit.                                  |
| `GET`  | `/api/v1/jobs/{jobId}/outputs`      | Retrieve verified `outputObjectKey` for a job.                                              |
