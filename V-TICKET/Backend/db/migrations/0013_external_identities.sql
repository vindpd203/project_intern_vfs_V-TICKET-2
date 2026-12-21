-- FEAT-ACC-017 đăng nhập Google (BR-ACC-036): định danh liên kết là `sub` của IdP, không phải email.
CREATE TABLE external_identities (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id),
    provider   TEXT NOT NULL CHECK (provider IN ('GOOGLE')),
    subject    TEXT NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 255),
    email      TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (provider, subject),
    UNIQUE (user_id, provider)
);
