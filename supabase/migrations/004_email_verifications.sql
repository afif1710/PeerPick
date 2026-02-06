-- Email Verifications Table
-- Stores email verification tokens for user signup

CREATE TABLE IF NOT EXISTS email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
    used BOOLEAN DEFAULT FALSE
);

-- Index on token for fast lookup during verification
CREATE INDEX IF NOT EXISTS idx_email_verifications_token ON email_verifications(token);

-- Index on user_id for fast lookup of user's verification status
CREATE INDEX IF NOT EXISTS idx_email_verifications_user_id ON email_verifications(user_id);

-- Index for cleanup queries (find expired/used tokens)
CREATE INDEX IF NOT EXISTS idx_email_verifications_expires_used ON email_verifications(expires_at, used);

-- Comment for documentation
COMMENT ON TABLE email_verifications IS 'Stores email verification tokens. Tokens expire after 24 hours.';
