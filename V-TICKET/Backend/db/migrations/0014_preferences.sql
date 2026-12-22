-- FEAT-ACC-019/020: hồ sơ cá nhân hóa và tùy chọn thông báo (BR-ACC-039, BR-ACC-040).
CREATE TABLE user_profiles (
    user_id                    UUID PRIMARY KEY REFERENCES users (id),
    preferred_categories       TEXT[] NOT NULL DEFAULT '{}',
    preferred_cities           TEXT[] NOT NULL DEFAULT '{}',
    preferred_venue_ids        UUID[] NOT NULL DEFAULT '{}',
    price_min_vnd              BIGINT CHECK (price_min_vnd >= 0),
    price_max_vnd              BIGINT CHECK (price_max_vnd <= 1000000000),
    preferred_zone             TEXT CHECK (preferred_zone IN ('NEAR_STAGE', 'CENTER', 'SIDE', 'BACK', 'BALCONY', 'ANY')),
    prefer_aisle               BOOLEAN NOT NULL DEFAULT false,
    default_party_size         SMALLINT NOT NULL DEFAULT 1 CHECK (default_party_size BETWEEN 1 AND 6),
    accessibility_needs        TEXT[] NOT NULL DEFAULT '{}',
    accessibility_consent_at   TIMESTAMPTZ,
    personalization_consent_at TIMESTAMPTZ,
    version                    INT NOT NULL DEFAULT 0,
    -- Version riêng cho ma trận thông báo: khóa (aggregate, version) của event không đụng If-Match của sở thích.
    notification_version       INT NOT NULL DEFAULT 0,
    updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (accessibility_needs = '{}' OR accessibility_consent_at IS NOT NULL),
    CHECK (price_min_vnd IS NULL OR price_max_vnd IS NULL OR price_min_vnd <= price_max_vnd)
);

CREATE TABLE notification_preferences (
    user_id    UUID NOT NULL REFERENCES users (id),
    category   TEXT NOT NULL CHECK (category IN ('SALES_OPENING', 'QUEUE_TURN', 'HOLD_EXPIRING', 'PAYMENT', 'TICKET',
                                                 'EVENT_CHANGE', 'REFUND', 'TICKET_TRANSFER', 'PROMOTION', 'SECURITY')),
    channel    TEXT NOT NULL CHECK (channel IN ('IN_APP', 'EMAIL', 'SMS', 'PUSH')),
    enabled    BOOLEAN NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, category, channel)
);

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('profile_preference.manage.own', 'PERM-ACC-036', 'ACC'),
    ('notification_preference.manage.own', 'PERM-ACC-037', 'ACC');
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('AUTHENTICATED', 'profile_preference.manage.own'),
    ('AUTHENTICATED', 'notification_preference.manage.own');
