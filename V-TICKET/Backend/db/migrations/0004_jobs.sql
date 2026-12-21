-- TASK-089d: hàng đợi job trong process API (ADR-018 O1). Cột theo OPS data-model §2 `ops.jobs`, đặt ở `public` (DB-OPEN-01).
-- `job_schedules` chưa tạo: lịch khai báo trong code (registry), chưa cần đồng bộ vào bảng.
CREATE TABLE jobs (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue            TEXT NOT NULL CHECK (queue ~ '^[a-z]+\.[a-z0-9-]+$'),
    state            TEXT NOT NULL DEFAULT 'QUEUED'
                     CHECK (state IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'DEAD', 'CANCELLED')),
    payload          JSONB NOT NULL DEFAULT '{}' CHECK (pg_column_size(payload) <= 65536),
    dedupe_key       TEXT,
    attempts         INT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    max_attempts     INT NOT NULL DEFAULT 5 CHECK (max_attempts BETWEEN 1 AND 100),
    run_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
    locked_by        TEXT,
    lease_expires_at TIMESTAMPTZ,
    last_error       TEXT CHECK (char_length(last_error) <= 2000),
    correlation_id   TEXT,
    completed_at     TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by       TEXT NOT NULL DEFAULT 'system',
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (state <> 'RUNNING' OR lease_expires_at IS NOT NULL)
);
CREATE INDEX jobs_ready ON jobs (queue, run_at) WHERE state IN ('QUEUED', 'FAILED');
CREATE INDEX jobs_lease ON jobs (lease_expires_at) WHERE state = 'RUNNING';
CREATE INDEX jobs_list ON jobs (state, queue, updated_at DESC);
CREATE UNIQUE INDEX jobs_dedupe ON jobs (queue, dedupe_key) WHERE state IN ('QUEUED', 'RUNNING', 'FAILED');
