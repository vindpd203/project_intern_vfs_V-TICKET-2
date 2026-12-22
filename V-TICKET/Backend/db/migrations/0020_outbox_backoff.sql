-- Relay chờ giãn dần giữa các lần giao lỗi (BR-OPS-013: 10s, 30s, 1m, 5m, 15m) thay vì thử lại mỗi vòng poll 200 ms.
ALTER TABLE outbox_messages ADD COLUMN next_attempt_at TIMESTAMPTZ;
