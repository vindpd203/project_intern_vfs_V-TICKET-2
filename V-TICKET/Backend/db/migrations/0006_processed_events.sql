-- TASK-033b: inbox cho consumer idempotent (ADR-007 §3, data-dictionary §3). Relay ghi trong cùng transaction với tác động nghiệp vụ.
CREATE TABLE processed_events (
    consumer     TEXT NOT NULL CHECK (consumer ~ '^[a-z][a-z0-9.-]*$'),
    event_id     UUID NOT NULL REFERENCES domain_events (event_id),
    processed_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    PRIMARY KEY (consumer, event_id)
);
-- Bằng chứng "đã xử lý" không được sửa; dọn dữ liệu cũ (nếu cần) làm bằng migration/job có quyền riêng.
REVOKE UPDATE, DELETE, TRUNCATE ON processed_events FROM vticket_app;
