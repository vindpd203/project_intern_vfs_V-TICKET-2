-- Tick cron kiểm `NOT EXISTS (queue, dedupe_key)` trên mọi trạng thái; `jobs_dedupe` chỉ phủ job chưa xong nên cần index đầy đủ.
CREATE INDEX jobs_dedupe_lookup ON jobs (queue, dedupe_key) WHERE dedupe_key IS NOT NULL;
