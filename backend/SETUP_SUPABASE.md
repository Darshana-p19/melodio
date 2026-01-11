# Supabase Setup Instructions

## 1. Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub, GitLab, or email

## 2. Create New Project
1. Click "New Project"
2. Enter project name: `melodio-music-app`
3. Set database password (save this securely!)
4. Choose region closest to your users
5. Click "Create new project"

## 3. Get Connection Details
After project creation:

### Database Connection String
1. Go to Project Settings → Database
2. Find "Connection string" → "URI"
3. Copy the PostgreSQL connection string
4. Format: `postgresql://postgres.[project-ref]:[password]@[host]:5432/postgres`

### API Keys
1. Go to Project Settings → API
2. Copy:
   - `Project URL` (e.g., `https://[project-ref].supabase.co`)
   - `anon` public key

## 4. Configure Environment
Update `backend/.env` file:

```env
DATABASE_URL=postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres
SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
SUPABASE_KEY=[YOUR-ANON-KEY]
SUPABASE_STORAGE_BUCKET=audio-files