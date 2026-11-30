
-- ==========================================
-- NotifyFlow: Initial Database Schema
-- Migration: 001_init
-- ==========================================

CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    api_key_hash TEXT NOT NULL UNIQUE,
    rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_tenant_rate_limit
        CHECK (rate_limit_per_min > 0)
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL REFERENCES tenants(id),

    channel VARCHAR(20) NOT NULL,
    recipient TEXT NOT NULL,
    template_id UUID,

    payload JSONB NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'queued',
    priority VARCHAR(10) NOT NULL DEFAULT 'normal',

    idempotency_key TEXT NOT NULL,
    request_hash TEXT NOT NULL,

    send_at TIMESTAMPTZ,
    attempt_count INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_messages_idempotency
        UNIQUE (tenant_id, idempotency_key),

    CONSTRAINT chk_messages_channel
        CHECK (channel IN ('email', 'webhook')),

    CONSTRAINT chk_messages_priority
        CHECK (priority IN ('high', 'normal', 'low')),

    CONSTRAINT chk_messages_status
        CHECK (status IN (
            'scheduled',
            'queued',
            'sending',
            'retrying',
            'sent',
            'delivered',
            'bounced',
            'suppressed',
            'dead'
        )),

    CONSTRAINT chk_messages_attempt_count
        CHECK (attempt_count >= 0)
);

CREATE INDEX idx_messages_status_updated_at
    ON messages(status, updated_at);
