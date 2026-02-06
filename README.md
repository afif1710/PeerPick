# PeerPick - Niche Review Platform

A modern, full-stack niche review platform where users can discover, review, and discuss various niches across technology, lifestyle, entertainment, and more.

## 🏗️ Tech Stack

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** + **Shadcn/UI** (Radix primitives)
- **React Router DOM** for navigation
- **Zustand** for state management
- **React Query** for server state
- **Supabase JS Client** for auth & storage

### Backend
- **FastAPI** (Python)
- **Supabase** (PostgreSQL + Auth + Storage)
- **JWT Authentication** (custom implementation)
- **Pydantic** for data validation

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- Supabase account & project

### 1. Clone & Install

```bash
git clone https://github.com/your-username/PeerPick.git
cd PeerPick

# Frontend
cd Frontend
npm install

# Backend
cd ../backend
pip install -r requirements.txt
```

### 2. Database Setup

1. **Create a Supabase project** at [supabase.com](https://supabase.com)

2. **Run migrations** in Supabase SQL Editor (Dashboard > SQL Editor):

   ```sql
   -- Run these files in order:
   -- 1. supabase/migrations/001_initial_schema.sql
   -- 2. supabase/migrations/002_rls_policies.sql
   -- 3. supabase/migrations/003_storage_policies.sql
   -- 4. scripts/seed.sql (optional, for initial data)
   ```

3. **Create storage bucket**:
   - Go to Storage in Supabase Dashboard
   - Create a bucket named `review-images`
   - Set it to **Public** for read access

4. **Configure storage policies** (Dashboard > Storage > Policies):
   - **SELECT**: Allow public read
   - **INSERT**: Allow authenticated users
   - **DELETE**: Allow owners only

### 3. Environment Configuration

```bash
# Copy example env file
cd backend
cp .env.example .env

# Edit .env with your Supabase credentials
# Get these from: Supabase Dashboard > Settings > API
```

**Required environment variables:**
| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (keep secret!) |
| `SECRET_KEY` | JWT signing secret |
| `STORAGE_BUCKET_NAME` | `review-images` |

### 4. Run the Application

```bash
# Terminal 1: Backend
cd backend
uvicorn server:app --reload --port 8001

# Terminal 2: Frontend
cd Frontend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8001
- **API Docs**: http://localhost:8001/docs

## Email Configuration

PeerPick uses a custom authentication system. To enable email verification sending, you must configure SMTP settings in the `.env` file. (If not configured, emails will be logged to the server console).

```env
SMTP_HOST=smtp.gmail.com   # Example for Gmail
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=no-reply@peerpick.app
```

---

## 👤 User Roles

### Regular Users
1. Sign up via the frontend registration page
2. Verify email (or set `email_verified=true` in DB for testing)
3. Can: Create reviews, suggest niches, report content

### Admin Users
1. **First-time setup**: Run the seed script to create initial admin:
   - Email: `admin@peerpick.app`
   - Password: `Admin123!`
   - ⚠️ **Change this password immediately!**

2. **Promoting existing users to admin**:
   ```sql
   -- Run in Supabase SQL Editor
   UPDATE users 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```

3. Admin capabilities:
   - Approve/reject suggested niches
   - Ban/unban users
   - Resolve content reports
   - View audit logs
   - Access analytics dashboard

### Moderators
```sql
-- Promote user to moderator
UPDATE users 
SET role = 'moderator' 
WHERE email = 'moderator@example.com';
```
- Similar to admin but cannot ban users or access analytics

---

## 📁 Project Structure

```
PeerPick/
├── Frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # UI components
│   │   ├── pages/           # Route pages
│   │   ├── hooks/           # Custom hooks
│   │   ├── store/           # Zustand stores
│   │   └── lib/             # Utilities
│   └── package.json
│
├── backend/                  # FastAPI backend
│   ├── server.py            # Main API routes
│   ├── auth.py              # JWT authentication
│   ├── models.py            # Pydantic models
│   ├── database.py          # Supabase client
│   ├── storage.py           # File upload handling
│   ├── config.py            # Settings
│   ├── requirements.txt
│   ├── .env                 # Local secrets (git-ignored)
│   └── .env.example         # Template
│
├── supabase/
│   └── migrations/          # SQL migrations
│       ├── 001_initial_schema.sql
│       ├── 002_rls_policies.sql
│       └── 003_storage_policies.sql
│
├── scripts/
│   └── seed.sql             # Initial data
│
└── .gitignore
```

---

## 🔒 Security Notes

- ⚠️ **Never commit `.env` files** - they contain secrets
- The `.gitignore` is configured to exclude all `.env` files
- Use `.env.example` as a template for collaborators
- RLS (Row Level Security) is enabled on all tables
- Backend uses service role key (bypasses RLS for admin operations)
- All user passwords are hashed with bcrypt

---

## 🧪 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/niches` | List niches |
| GET | `/api/niches/{slug}` | Get niche by slug |
| GET | `/api/niches/{slug}/reviews` | Get reviews for niche |
| POST | `/api/reviews` | Create review |
| GET | `/api/search` | Search content |
| POST | `/api/upload/presign` | Get upload URL |
| GET | `/api/admin/*` | Admin endpoints |

Full API documentation available at `/docs` when running the backend.

---

## 📝 License

MIT License - feel free to use this project for learning or building your own niche review platform!
