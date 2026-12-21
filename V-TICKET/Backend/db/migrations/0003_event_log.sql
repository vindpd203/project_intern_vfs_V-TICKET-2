-- TASK-033a: event log, Transactional Outbox, audit log (ADR-007, gate A duyệt 21/12/2026).
-- Schema `public` theo DB-OPEN-01; cột theo data-dictionary §3, event-driven-design §4, audit-logging §1.

CREATE TABLE domain_events (
    sequence          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- đơn điệu toàn cục, MOD-20 replay theo cột này
    event_id          UUID NOT NULL UNIQUE,
    event_type        TEXT NOT NULL CHECK (event_type ~ '^[a-z]+(\.[a-z_]+)+$'),
    schema_version    INT NOT NULL DEFAULT 1 CHECK (schema_version >= 1),
    aggregate_type    TEXT NOT NULL,
    aggregate_id      UUID NOT NULL,
    aggregate_version INT NOT NULL CHECK (aggregate_version >= 1),
    partition_key     TEXT NOT NULL,
    occurred_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    recorded_at       TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    correlation_id    UUID NOT NULL,
    causation_id      UUID,
    trace_id          TEXT,
    actor_user_id     UUID,
    actor_role        TEXT,
    organization_id   UUID,
    environment       TEXT NOT NULL DEFAULT 'LIVE' CHECK (environment = 'LIVE'), -- event mô phỏng không vào đây (INV-012)
    payload           JSONB NOT NULL
);
-- UNIQUE (TTM data-model): hai transaction không cùng ghi một version của aggregate; replay phát hiện khoảng trống (BR-TTM-010).
CREATE UNIQUE INDEX domain_events_by_aggregate ON domain_events (aggregate_type, aggregate_id, aggregate_version);
CREATE INDEX domain_events_by_correlation ON domain_events (correlation_id);

CREATE TABLE outbox_messages (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- relay đọc theo id tăng
    event_id         UUID NOT NULL UNIQUE REFERENCES domain_events (event_id),
    event_type       TEXT NOT NULL,
    partition_key    TEXT NOT NULL,
    payload          JSONB NOT NULL, -- envelope đầy đủ, đã lọc PII
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at     TIMESTAMPTZ,
    attempts         INT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    last_error       TEXT,
    dead_lettered_at TIMESTAMPTZ
);
CREATE INDEX outbox_messages_pending ON outbox_messages (id) WHERE published_at IS NULL AND dead_lettered_at IS NULL;

-- Chuỗi băm prev_hash/hash chưa làm: quyết định mở (audit-logging §6).
CREATE TABLE audit_logs (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    occurred_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    actor_type             TEXT NOT NULL CHECK (actor_type IN ('USER', 'SYSTEM', 'JOB')),
    actor_user_id          UUID, -- không FK: audit còn khi user bị ẩn danh hóa
    actor_role             TEXT,
    actor_scope_type       TEXT CHECK (actor_scope_type IN ('PLATFORM', 'ORGANIZATION', 'VENUE', 'EVENT', 'PERFORMANCE', 'OWN')),
    actor_scope_id         UUID,
    break_glass_session_id UUID,
    action                 TEXT NOT NULL,
    module                 TEXT NOT NULL,
    resource_type          TEXT NOT NULL,
    resource_id            TEXT,
    organization_id        UUID,
    result                 TEXT NOT NULL CHECK (result IN ('SUCCESS', 'DENIED', 'FAILED')),
    reason                 TEXT,
    before_state           JSONB,
    after_state            JSONB,
    metadata               JSONB,
    correlation_id         UUID,
    trace_id               TEXT NOT NULL,
    ip_address             INET,
    user_agent             TEXT CHECK (char_length(user_agent) <= 512),
    CHECK ((actor_type = 'USER') = (actor_user_id IS NOT NULL))
);
CREATE INDEX audit_logs_by_time ON audit_logs (occurred_at);
CREATE INDEX audit_logs_by_actor ON audit_logs (actor_user_id, occurred_at);
CREATE INDEX audit_logs_by_resource ON audit_logs (resource_type, resource_id);
CREATE INDEX audit_logs_by_correlation ON audit_logs (correlation_id);

-- Append-only (INV-012, audit-logging §3): app chỉ INSERT/SELECT. outbox_messages giữ UPDATE cho relay đánh dấu published_at.
REVOKE UPDATE, DELETE, TRUNCATE ON domain_events, audit_logs FROM vticket_app;
-- shortcut: id/sequence identity cấp lúc INSERT, không theo thứ tự commit — relay/replay (TASK-033b) không được đọc kiểu `id > last` mà bỏ qua dòng commit muộn.
