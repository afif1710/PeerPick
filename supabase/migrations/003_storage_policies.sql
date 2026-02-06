-- ============================================================
-- PeerPick Storage Policies
-- Migration: 003_storage_policies.sql
-- Description: Configures storage bucket policies for review-images
-- ============================================================

-- ============================================================
-- NOTE: Storage policies are typically configured via Supabase Dashboard
-- or using the Supabase Management API. This file documents the policies
-- and provides SQL that can be run in the Supabase SQL Editor.
-- ============================================================

-- First, ensure the bucket exists (run in Supabase SQL Editor)
-- The bucket should already exist as per user confirmation

-- ============================================================
-- STORAGE POLICIES FOR 'review-images' BUCKET
-- ============================================================

-- Policy 1: Public read access for all files
-- Anyone can view/download uploaded images
INSERT INTO storage.policies (name, bucket_id, operation, definition)
SELECT 
    'Public Read Access',
    'review-images',
    'SELECT',
    '(bucket_id = ''review-images'')'::jsonb
WHERE NOT EXISTS (
    SELECT 1 FROM storage.policies 
    WHERE bucket_id = 'review-images' AND name = 'Public Read Access'
);

-- Policy 2: Authenticated users can upload files
-- Users must be logged in to upload
INSERT INTO storage.policies (name, bucket_id, operation, definition)
SELECT 
    'Authenticated Upload',
    'review-images',
    'INSERT',
    '(bucket_id = ''review-images'' AND auth.role() = ''authenticated'')'::jsonb
WHERE NOT EXISTS (
    SELECT 1 FROM storage.policies 
    WHERE bucket_id = 'review-images' AND name = 'Authenticated Upload'
);

-- Policy 3: Users can update their own uploads
INSERT INTO storage.policies (name, bucket_id, operation, definition)
SELECT 
    'Owner Update',
    'review-images',
    'UPDATE',
    '(bucket_id = ''review-images'' AND auth.uid()::text = owner)'::jsonb
WHERE NOT EXISTS (
    SELECT 1 FROM storage.policies 
    WHERE bucket_id = 'review-images' AND name = 'Owner Update'
);

-- Policy 4: Users can delete their own uploads
INSERT INTO storage.policies (name, bucket_id, operation, definition)
SELECT 
    'Owner Delete',
    'review-images',
    'DELETE',
    '(bucket_id = ''review-images'' AND auth.uid()::text = owner)'::jsonb
WHERE NOT EXISTS (
    SELECT 1 FROM storage.policies 
    WHERE bucket_id = 'review-images' AND name = 'Owner Delete'
);

-- ============================================================
-- ALTERNATIVE: If the above doesn't work, use these RLS-style policies
-- Run this in Supabase SQL Editor
-- ============================================================

/*
-- Make bucket public for reading
UPDATE storage.buckets 
SET public = TRUE 
WHERE id = 'review-images';

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read from review-images bucket
CREATE POLICY "Public read for review-images" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'review-images');

-- Policy: Authenticated users can upload to review-images
CREATE POLICY "Authenticated upload to review-images" ON storage.objects
    FOR INSERT
    WITH CHECK (
        bucket_id = 'review-images' 
        AND auth.role() = 'authenticated'
    );

-- Policy: Users can update their own files
CREATE POLICY "Owner update in review-images" ON storage.objects
    FOR UPDATE
    USING (
        bucket_id = 'review-images' 
        AND auth.uid()::text = owner
    );

-- Policy: Users can delete their own files
CREATE POLICY "Owner delete in review-images" ON storage.objects
    FOR DELETE
    USING (
        bucket_id = 'review-images' 
        AND auth.uid()::text = owner
    );
*/

-- ============================================================
-- SUCCESS MESSAGE
-- ============================================================
DO $$
BEGIN
    RAISE NOTICE 'PeerPick storage policies migration 003 completed!';
    RAISE NOTICE 'NOTE: You may need to configure storage policies via Supabase Dashboard.';
    RAISE NOTICE 'Go to Storage > Policies > review-images to verify.';
END $$;
