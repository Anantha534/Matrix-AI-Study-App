# Matrix AI Study App — Backend

This repository contains the backend (FastAPI) and a simple Next.js frontend for the Matrix AI Study App.

Quick start (Windows PowerShell):

```powershell
# 1) Activate the Python virtual environment
.\venv\Scripts\Activate.ps1

# 2) Install dependencies
python -m pip install -r requirements.txt

# 3) Run backend (development)
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 4) Start frontend (dev)
cd frontend
npm install
npm run dev
```

Environment variables (create a `.env` file in backend root):

- `GEMINI_API_KEY` - Gemini / GenAI API key
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_KEY` - Supabase anon/public key (optional for read-only access; the backend uses the service role key for writes)
- `SUPABASE_SERVICE_ROLE_KEY` - required Supabase service_role key for backend writes, especially `documents` inserts
- `JWT_SECRET_KEY` - Secret for JWT signing
- (optional) `JWT_ALGORITHM`, `JWT_EXPIRE_MINUTES`

Basic test (import app):

```powershell
# Use venv python
.\venv\Scripts\python.exe -c "from app.main import app; print(app.title, len(app.routes))"
```

Run backend tests:

```powershell
# From the backend folder
.\run_tests.ps1
```

Run backend tests on macOS/Linux:

```bash
./run_tests.sh
```

Run integration tests:

```bash
python -m unittest discover -s tests -p 'test_*.py'
```

Docker build:

```bash
docker build -t matrix-ai-backend .
```

Run container:

```bash
docker run -e GEMINI_API_KEY="$GEMINI_API_KEY" -e SUPABASE_URL="$SUPABASE_URL" -e SUPABASE_KEY="$SUPABASE_KEY" -e JWT_SECRET_KEY="$JWT_SECRET_KEY" -p 8000:8000 matrix-ai-backend
```

Docker Compose:

```bash
docker compose up --build
```

Notes
- The frontend page at `frontend/app/page.tsx` is a minimal client UI that calls the backend REST endpoints.
- Supabase schema migration template is in `migrations/create_tables.sql`.
- AI model outputs are parsed as JSON when possible and validated against Pydantic models.
- GitHub Actions CI is configured in `.github/workflows/ci.yml` for backend compile/tests and frontend build.
- `.env.example` is provided to help set local environment variables.

Next steps
- Apply `migrations/create_tables.sql` in Supabase or your own PostgreSQL-compatible database.
- Ensure production values are set for `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_KEY`, and `JWT_SECRET_KEY`.

Next steps
- Add CI, run integration tests against a test Supabase instance, and harden prompt parsing.

## Matrix AI Study Assistant (Agensi Skill)

In addition to the full **React + FastAPI** Matrix AI Study web application in this repository, a separate, lightweight AI agent skill is published on Agensi:

- **Skill Name:** Matrix AI Study Assistant
- **Public Listing:** https://www.agensi.io/skills/matrix-ai-study-assistant

### How It Differs from the Web App
The web application provides a full-stack interface with React, FastAPI, Supabase authentication/storage, ChromaDB retrieval, and Gemini API integration. The Agensi skill is a standalone, reusable skill package designed to be used directly inside AI agent workflows without running the React frontend, FastAPI server, or Supabase backend.

### Core Capabilities
- **Document-Based Summaries:** Condenses uploaded PDF study material into concise, source-grounded overviews.
- **Structured Notes:** Organizes key concepts, definitions, formulas/takeaways, and flashcards into reusable study notes.
- **Practice Quizzes:** Generates multiple-choice questions (with answers and explanations) and short-answer questions from the source document.
- **Document-Grounded Q&A:** Answers follow-up study questions based on the provided document content and notes when information is not present in the source.
