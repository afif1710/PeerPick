-- ============================================================
-- PeerPick Row Level Security Policies
-- Migration: 002_rls_policies.sql
-- Description: Enables RLS and creates security policies
-- ============================================================

-- ============================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE niches ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTION: Check if user is admin or moderator
-- ============================================================
CREATE OR REPLACE FUNCTION is_admin_or_moderator(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM users 
        WHERE id = user_id 
        AND role IN ('admin', 'moderator')
        AND banned = FALSE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- USERS TABLE POLICIES
-- ============================================================

-- Policy: Anyone can read basic user info (for author display)
DROP POLICY IF EXISTS users_public_read ON users;
CREATE POLICY users_public_read ON users
    FOR SELECT
    USING (banned = FALSE);

-- Policy: Users can update their own profile
DROP POLICY IF EXISTS users_update_own ON users;
CREATE POLICY users_update_own ON users
    FOR UPDATE
    USING (auth.uid()::text = id::text)
    WITH CHECK (auth.uid()::text = id::text);

-- Policy: Users can insert (signup handled by service role, but defense-in-depth)
DROP POLICY IF EXISTS users_insert_self ON users;
CREATE POLICY users_insert_self ON users
    FOR INSERT
    WITH CHECK (auth.uid()::text = id::text);

-- Policy: Admins can do everything on users
DROP POLICY IF EXISTS users_admin_all ON users;
CREATE POLICY users_admin_all ON users
    FOR ALL
    USING (is_admin_or_moderator(auth.uid()));

-- ============================================================
-- NICHES TABLE POLICIES
-- ============================================================

-- Policy: Anyone can read active niches
DROP POLICY IF EXISTS niches_public_read ON niches;
CREATE POLICY niches_public_read ON niches
    FOR SELECT
    USING (status = 'active');

-- Policy: Authenticated users can suggest niches (insert pending)
DROP POLICY IF EXISTS niches_user_suggest ON niches;
CREATE POLICY niches_user_suggest ON niches
    FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL 
        AND status = 'pending'
        AND suggested_by = auth.uid()
    );

-- Policy: Admins can manage all niches
DROP POLICY IF EXISTS niches_admin_all ON niches;
CREATE POLICY niches_admin_all ON niches
    FOR ALL
    USING (is_admin_or_moderator(auth.uid()));

-- ============================================================
-- REVIEWS TABLE POLICIES
-- ============================================================

-- Policy: Anyone can read non-hidden reviews
DROP POLICY IF EXISTS reviews_public_read ON reviews;
CREATE POLICY reviews_public_read ON reviews
    FOR SELECT
    USING (hidden = FALSE);

-- Policy: Authenticated users can create reviews
DROP POLICY IF EXISTS reviews_user_insert ON reviews;
CREATE POLICY reviews_user_insert ON reviews
    FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL 
        AND author_id = auth.uid()
    );

-- Policy: Authors can update their own reviews
DROP POLICY IF EXISTS reviews_author_update ON reviews;
CREATE POLICY reviews_author_update ON reviews
    FOR UPDATE
    USING (author_id = auth.uid())
    WITH CHECK (author_id = auth.uid());

-- Policy: Authors can delete (soft-delete via hidden) their own reviews
DROP POLICY IF EXISTS reviews_author_delete ON reviews;
CREATE POLICY reviews_author_delete ON reviews
    FOR DELETE
    USING (author_id = auth.uid());

-- Policy: Admins can manage all reviews
DROP POLICY IF EXISTS reviews_admin_all ON reviews;
CREATE POLICY reviews_admin_all ON reviews
    FOR ALL
    USING (is_admin_or_moderator(auth.uid()));

-- ============================================================
-- REPORTS TABLE POLICIES
-- ============================================================

-- Policy: Users can create reports
DROP POLICY IF EXISTS reports_user_insert ON reports;
CREATE POLICY reports_user_insert ON reports
    FOR INSERT
    WITH CHECK (
        auth.uid() IS NOT NULL 
        AND reporter_id = auth.uid()
    );

-- Policy: Users can view their own reports
DROP POLICY IF EXISTS reports_user_read_own ON reports;
CREATE POLICY reports_user_read_own ON reports
    FOR SELECT
    USING (reporter_id = auth.uid());

-- Policy: Admins can manage all reports
DROP POLICY IF EXISTS reports_admin_all ON reports;
CREATE POLICY reports_admin_all ON reports
    FOR ALL
    USING (is_admin_or_moderator(auth.uid()));

-- ============================================================
-- AUDIT LOGS TABLE POLICIES
-- ============================================================

-- Policy: Only admins can read audit logs
DROP POLICY IF EXISTS audit_logs_admin_read ON audit_logs;
CREATE POLICY audit_logs_admin_read ON audit_logs
    FOR SELECT
    USING (is_admin_or_moderator(auth.uid()));

-- Policy: Service role can insert (backend uses service role)
-- Note: Service role bypasses RLS, so this is for documentation
DROP POLICY IF EXISTS audit_logs_service_insert ON audit_logs;
CREATE POLICY audit_logs_service_insert ON audit_logs
    FOR INSERT
    WITH CHECK (TRUE);

-- ============================================================
-- SUCCESS MESSAGE
-- ============================================================
DO $$
BEGIN
    RAISE NOTICE 'PeerPick RLS policies migration 002 completed successfully!';
END $$;
