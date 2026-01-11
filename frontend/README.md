### **Step 1: Create Backend Files**
```bash
cd backend
# Create README.md
echo "# Melodio Music Streaming Platform - Backend 🎵

Flask backend API for the Melodio music streaming platform.

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- pip (Python package manager)

### Installation

1. **Navigate to backend directory**
\`\`\`bash
cd melodio-backend
\`\`\`

2. **Create and activate virtual environment**
\`\`\`bash
# Windows
python -m venv venv
venv\\Scripts\\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
\`\`\`

3. **Install dependencies**
\`\`\`bash
pip install -r requirements.txt
\`\`\`

4. **Start the server**
\`\`\`bash
python app.py
\`\`\`

The server will start at \`http://localhost:5000\`

## 📡 API Endpoints

### Public Endpoints
- \`GET /api/health\` - Health check
- \`GET /api/test\` - Test endpoint
- \`GET /api/music/direct/tracks\` - Get music tracks
- \`GET /api/podcast/direct/\` - Get podcasts
- \`GET /api/recent/\` - Recently played
- \`GET /api/recent/resume\` - Resume playback

### Authentication Required
- \`POST /api/auth/login\` - User login
- \`POST /api/auth/register\` - User registration
- \`POST /api/auth/logout\` - User logout
- \`POST /api/auth/refresh\` - Refresh token

### Music Endpoints
- \`GET /api/music/stream/<id>\` - Stream audio
- \`GET /api/music/tracks\` - Get user tracks
- \`POST /api/music/like/<id>\` - Like a track

### Admin Endpoints
- \`POST /api/admin/upload/track\` - Upload audio tracks
- \`POST /api/admin/upload/podcast\` - Upload podcast
- \`GET /api/admin/stats\` - System statistics
- \`GET /api/admin/storage/files\` - List storage files
- \`GET /api/admin/health\` - Admin health check

## 🔧 Development

### Environment Setup
Create a \`.env\` file:
\`\`\`env
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=sqlite:///melodio.db
CORS_ORIGINS=http://localhost:5173
\`\`\`

### Database Setup
\`\`\`bash
# The database is automatically created on first run
python app.py
\`\`\`

## 📞 Support
For issues or questions, check the project documentation." > README.md

# Create .env.example
echo "# Flask Configuration
SECRET_KEY=dev-secret-key-change-in-production
JWT_SECRET_KEY=jwt-secret-key-change-in-production

# Database
DATABASE_URL=sqlite:///melodio.db

# CORS Configuration
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# Supabase (Optional)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_STORAGE_BUCKET=audio-files

# Logging
LOG_LEVEL=INFO

# File Upload
MAX_UPLOAD_SIZE=52428800  # 50MB" > .env.example

cd frontend
# Create README.md
echo "# Melodio Music Streaming Platform - Frontend 🎵

A modern, responsive music and podcast streaming platform built with React, Vite, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Backend server running on \`http://localhost:5000\`

### Installation

1. **Navigate to frontend directory**
\`\`\`bash
cd melodio-frontend
\`\`\`

2. **Install dependencies**
\`\`\`bash
npm install
# or
yarn install
\`\`\`

3. **Configure environment variables**
\`\`\`bash
cp .env.example .env
\`\`\`

4. **Start development server**
\`\`\`bash
npm run dev
# or
yarn dev
\`\`\`

The app will be available at \`http://localhost:5173\`

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm run preview\` | Preview production build |
| \`npm run lint\` | Run ESLint |

## 🔌 Backend Integration

Make sure your Flask backend is running at \`http://localhost:5000\` before starting the frontend.

## 📁 Project Structure

\`\`\`
melodio-frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── contexts/      # React Context providers
│   ├── services/      # API services
│   └── utils/         # Utility functions
├── public/            # Static assets
├── index.html         # HTML template
└── package.json       # Dependencies
\`\`\`

## 🔧 Development

### Environment Setup
Create a \`.env\` file:
\`\`\`env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Melodio
\`\`\`

### Running the App
\`\`\`bash
# Start backend first
cd ../backend
python app.py

# Then start frontend in another terminal
cd ../frontend
npm run dev
\`\`\`

## 📞 Support
For issues or questions, check the backend documentation." > README.md

# Create .env.example
echo "VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=Melodio
VITE_APP_VERSION=1.0.0
VITE_ENABLE_ANALYTICS=false" > .env.example