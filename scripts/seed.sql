-- ============================================================
-- PeerPick Seed Data
-- Script: seed.sql
-- Description:
--   - Creates / updates admin user
--   - Inserts initial niche (category) data
--
-- SAFE TO RE-RUN:
--   - Uses ON CONFLICT to avoid duplicates
--   - Does NOT hardcode UUIDs for niches
-- ============================================================


-- ============================================================
-- ADMIN USER
-- ============================================================
-- Email: admin@peerpick.app
-- Password (plaintext): Admin123!
-- Password is already bcrypt-hashed
--
-- IMPORTANT:
--   1. Use this only for local / staging
--   2. Change password immediately after first login
--   3. In production, promote an existing user instead
--
-- Recommended production approach:
--   UPDATE users SET role = 'admin' WHERE email = 'you@email.com';
-- ============================================================

INSERT INTO users (
    id,
    email,
    name,
    password_hash,
    role,
    email_verified,
    banned,
    created_at
)
VALUES (
    'a0000000-0000-0000-0000-000000000001', -- valid UUID (hex-only)
    'admin@peerpick.app',
    'PeerPick Admin',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G0YX8FQ8HrWvHe', -- Admin123!
    'admin',
    TRUE,
    FALSE,
    NOW()
)
ON CONFLICT (email) DO UPDATE
SET
    role = 'admin',
    email_verified = TRUE;


-- ============================================================
-- INITIAL NICHES (CATEGORIES)
-- ============================================================
-- NOTE:
--   - IDs are auto-generated (uuid_generate_v4 / gen_random_uuid)
--   - This avoids invalid UUID errors and future migrations pain
--   - `slug` is the unique identifier
-- ============================================================


-- ------------------------------------------------------------
-- Technology & Software
-- ------------------------------------------------------------
INSERT INTO niches (name, slug, description, icon, status, created_at)
VALUES
    (
        'Programming Languages',
        'programming-languages',
        'Reviews and discussions about programming languages like Python, JavaScript, Rust, Go, and more.',
        '💻',
        'active',
        NOW()
    ),
    (
        'Web Frameworks',
        'web-frameworks',
        'Compare and review web development frameworks including React, Vue, Angular, Next.js, and others.',
        '🌐',
        'active',
        NOW()
    ),
    (
        'Developer Tools',
        'developer-tools',
        'IDEs, code editors, terminal tools, and productivity software for developers.',
        '🛠️',
        'active',
        NOW()
    ),
    (
        'Cloud Services',
        'cloud-services',
        'AWS, Google Cloud, Azure, Vercel, and other cloud platforms and services.',
        '☁️',
        'active',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;


-- ------------------------------------------------------------
-- Lifestyle & Productivity
-- ------------------------------------------------------------
INSERT INTO niches (name, slug, description, icon, status, created_at)
VALUES
    (
        'Productivity Apps',
        'productivity-apps',
        'Task managers, note-taking apps, calendars, and tools to boost your productivity.',
        '📱',
        'active',
        NOW()
    ),
    (
        'Fitness & Health',
        'fitness-health',
        'Workout programs, fitness equipment, health supplements, and wellness products.',
        '💪',
        'active',
        NOW()
    ),
    (
        'Books & Learning',
        'books-learning',
        'Book reviews, online courses, educational platforms, and learning resources.',
        '📚',
        'active',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;


-- ------------------------------------------------------------
-- Entertainment & Media
-- ------------------------------------------------------------
INSERT INTO niches (name, slug, description, icon, status, created_at)
VALUES
    (
        'Streaming Services',
        'streaming-services',
        'Netflix, Disney+, Spotify, YouTube Premium, and other streaming platforms.',
        '🎬',
        'active',
        NOW()
    ),
    (
        'Gaming',
        'gaming',
        'Video games, gaming consoles, PC hardware, and gaming accessories.',
        '🎮',
        'active',
        NOW()
    ),
    (
        'Podcasts',
        'podcasts',
        'Podcast recommendations, podcast apps, and audio content platforms.',
        '🎙️',
        'active',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;


-- ------------------------------------------------------------
-- Finance & Business
-- ------------------------------------------------------------
INSERT INTO niches (name, slug, description, icon, status, created_at)
VALUES
    (
        'Fintech Apps',
        'fintech-apps',
        'Banking apps, payment platforms, budgeting tools, and investment apps.',
        '💰',
        'active',
        NOW()
    ),
    (
        'SaaS Products',
        'saas-products',
        'Software as a Service products for businesses and individuals.',
        '🏢',
        'active',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;


-- ------------------------------------------------------------
-- Creative & Design
-- ------------------------------------------------------------
INSERT INTO niches (name, slug, description, icon, status, created_at)
VALUES
    (
        'Design Tools',
        'design-tools',
        'Figma, Sketch, Adobe Creative Suite, Canva, and other design software.',
        '🎨',
        'active',
        NOW()
    ),
    (
        'AI & Machine Learning',
        'ai-machine-learning',
        'AI tools, ML frameworks, ChatGPT alternatives, and AI-powered products.',
        '🤖',
        'active',
        NOW()
    ),
    (
        'Photography Gear',
        'photography-gear',
        'Cameras, lenses, photography accessories, and photo editing software.',
        '📷',
        'active',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- SUCCESS MESSAGE
-- ============================================================
DO $$
BEGIN
    RAISE NOTICE 'PeerPick seed data inserted successfully!';
    RAISE NOTICE 'Admin login → admin@peerpick.app / Admin123!';
    RAISE NOTICE 'IMPORTANT: Change admin password immediately.';
END $$;
