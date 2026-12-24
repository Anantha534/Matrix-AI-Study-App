# Matrix AI Study App

Full-stack AI-powered study tutor built with **React**, **FastAPI**, **Supabase**, **ChromaDB**, and **Google Gemini AI**. Upload PDF study materials, ask document-grounded questions, generate structured notes and flashcards, and take adaptive multiple-choice quizzes.

> **Note:** Both `backend/README.md` and `frontend/README.md` are preserved with component-specific instructions.

---

## Features

- **Authentication & Sessions**
  - User registration, login, and session verification (`GET /api/v1/auth/me`) with bcrypt password hashing and JWT bearer tokens.
  - Normalized email handling, duplicate account conflict detection (`409`), and strong password validation (8–72 UTF-8 bytes, uppercase letter, digit).
  - Single-use **Forgot Password / Reset Password** flow with optional SMTP email delivery and development-mode preview when SMTP is not configured.
- **PDF Upload & Document Management**
  - Upload PDF files (`POST /api/v1/upload/pdf`), validate size/pages/encryption, extract text with `pypdf`, split into overlapping chunks (`500` chars / `100` overlap), and index embeddings in ChromaDB (`all-MiniLM-L6-v2`).
  - List and delete user documents (`GET /api/v1/documents/`, `GET /api/v1/documents/{document_id}`, `DELETE /api/v1/documents/{document_id}`).
  - Automatic fallback when optional `documents` columns (`file_size`, `total_pages`, `total_chunks`) are missing in Supabase (`PGRST204`).
- **AI Tutor Chat (RAG)**
  - Grounded question answering (`POST /api/v1/chat/ask` and `POST /api/v1/chat/ask/stream`) with optional document scoping.
  - Thread-safe lazy initialization of ChromaDB and the embedding model, bounded LRU query-embedding caching, and `BackgroundTasks` chat history persistence.
- **Smart Notes & Flashcards**
  - Generate structured Markdown summaries and Q&A flashcards (`POST /api/v1/notes/generate`) from an uploaded PDF or focus topic using JSON-mode Gemini output.
- **Quiz Arena**
  - Generate 1–10 difficulty-tuned MCQs (`easy`, `medium`, `hard`) via `POST /api/v1/quiz/generate`, with interactive scoring and answer review.
- **Health & Diagnostics**
  - Health endpoint (`GET /api/v1/test/health`), database check (`GET /api/v1/test/db`), and safe DNS/connectivity diagnostics (`GET /api/v1/test/db/diagnostics`) that expose no credentials.
- **Analytics & History**
  - Per-user analytics (`GET /api/v1/analytics/overview`) and chat history (`GET /api/v1/history/`, `GET /api/v1/history/{document_id}`).

---

## Matrix AI Study Assistant (Agensi Skill)

In addition to the full **React + FastAPI** web application in this repository, a separate, lightweight AI agent skill is published on Agensi:

- **Skill Name:** Matrix AI Study Assistant
- **Public Listing:** https://www.agensi.io/skills/matrix-ai-study-assistant

### How It Differs from the Web Application
The web application provides a full-stack browser UI backed by React, FastAPI, Supabase authentication/storage, ChromaDB retrieval, and Gemini API calls. The Agensi skill is a standalone, reusable skill package designed to run inside AI agent workflows without deploying the React frontend, FastAPI server, or Supabase backend.

### Core Capabilities
- **Document-Based Summaries:** Condenses uploaded PDF study material into concise, source-grounded overviews.
- **Structured Notes:** Organizes key concepts, definitions, formulas/takeaways, and flashcards into reusable study notes.
- **Practice Quizzes:** Generates multiple-choice questions (with answers and explanations) and short-answer questions from the source document.
- **Document-Grounded Q&A:** Answers follow-up study questions based on the provided document content and notes when information is not present in the source.

---

## Architecture & Project Structure

```text
Matrix-AI-Study-App/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routers (auth, upload, chat, notes, quiz, documents, history, analytics, test)
│   │   ├── core/           # Configuration (config.py) & rate limiter
│   │   ├── db/             # Supabase client & safe connection diagnostics
│   │   ├── dependencies/   # JWT authentication dependency
│   │   ├── models/         # Pydantic request/response schemas
│   │   ├── services/       # Gemini AI, RAG/ChromaDB, PDF, auth, email, documents, analytics, history
│   │   ├── utils/          # Password hashing & fingerprint helpers
│   │   └── main.py         # FastAPI application entrypoint
│   ├── migrations/         # create_tables.sql (Supabase/PostgreSQL schema)
│   ├── tests/              # Unit & integration test suite (unittest)
│   ├── .env.example        # Environment variable template
│   └── requirements.txt    # Python dependencies
└── frontend/
    ├── src/
    │   ├── components/     # Shared UI & AuthLayout components
    │   ├── context/        # AuthContext (session persistence & multi-tab sync)
    │   ├── layouts/        # MainLayout
    │   ├── pages/          # Login, Signup, ForgotPassword, ResetPassword, Dashboard, Upload, Chat, Notes, Quiz, Profile
    │   └── services/       # Axios API client & error formatting (api.js)
    └── package.json        # Node/React dependencies & scripts
```

---

## Technologies

- **Frontend:** React 19, React Router DOM 7, Axios, Framer Motion, Lucide React, React Markdown, Recharts, Create React App (`react-scripts` 5.0.1)
- **Backend:** FastAPI, Uvicorn, Pydantic / Pydantic Settings, `pypdf`, `google-generativeai` (`gemini-2.5-flash` with `gemini-2.0-flash` fallback), `python-jose`, `bcrypt`
- **Database & Vector Store:** Supabase (PostgreSQL), ChromaDB (`all-MiniLM-L6-v2` via `sentence-transformers`, `langchain-text-splitters`)

---

## Setup Instructions

### 1. Database (Supabase)
Apply `backend/migrations/create_tables.sql` in your Supabase SQL Editor to create the `users`, `documents`, and `chat_history` tables.

### 2. Backend (FastAPI)

From `backend/`:

```powershell
# Windows PowerShell
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env   # then fill in your own values
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

API docs are available at `http://localhost:8000/docs`.

### 3. Frontend (React)

From `frontend/`:

```powershell
npm install
npm start
```

The app runs at `http://localhost:3000`. Set `REACT_APP_API_URL` if your backend is hosted at a URL other than `http://localhost:8000/api/v1`.

---

## Environment Variables (`backend/.env`)

See `backend/.env.example` for the template (never commit real `.env` files or secrets):

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_KEY` | Yes | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Recommended | Service role key used by backend writes when provided |
| `JWT_SECRET_KEY` | Yes | Secret key used to sign JWT access and reset tokens |
| `JWT_ALGORITHM` | No | Default: `HS256` |
| `JWT_EXPIRE_MINUTES` | No | Default: `60` |
| `PASSWORD_RESET_EXPIRE_MINUTES` | No | Default: `30` |
| `APP_ENV` | No | Default: `development` |
| `FRONTEND_URL` | No | Default: `http://localhost:3000` (used for reset links) |
| `ALLOWED_ORIGINS` | No | Default: `http://localhost:3000,http://localhost:5173` |
| `TRUSTED_HOSTS` | No | Default: `localhost,127.0.0.1,testserver` |
| `FORCE_HTTPS` | No | Default: `false` |
| `AI_CHAT_TIMEOUT_SECONDS` | No | Default: `30` |
| `AI_GENERATION_TIMEOUT_SECONDS` | No | Default: `45` |
| `AI_MAX_CONTEXT_CHARS` | No | Default: `6000` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_USE_TLS` | No | Optional SMTP configuration for password-reset emails |

---

## Testing

### Backend
From `backend/`:

```powershell
# Compile check
python -m compileall -q app tests

# Run all unit and integration tests
python -m unittest discover -s tests -p "test_*.py" -v
```

Helper scripts `backend/run_tests.ps1` (Windows) and `backend/run_tests.sh` (macOS/Linux) are also included.

### Frontend
From `frontend/`:

```powershell
# Production build
npm run build
```

---

## Further Documentation

- [`backend/README.md`](backend/README.md) — Backend Docker, testing scripts, and Agensi skill notes
- [`frontend/README.md`](frontend/README.md) — Create React App scripts and build info
