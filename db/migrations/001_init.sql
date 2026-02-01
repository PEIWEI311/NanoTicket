CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(64) NOT NULL,
    sku_id VARCHAR(64) NOT NULL,
    state VARCHAR(16) NOT NULL CHECK (state IN ('Reserved', 'Paid', 'Expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    payment_session_id VARCHAR(128)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_user_reserved
    ON orders(user_id)
    WHERE state = 'Reserved';

CREATE INDEX IF NOT EXISTS idx_orders_sku_state ON orders(sku_id, state);
CREATE INDEX IF NOT EXISTS idx_orders_expires_at ON orders(expires_at);
