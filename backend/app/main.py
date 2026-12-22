import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from fastapi import Request

from app.api.auth import router as auth_router
from app.api.upload import router as upload_router
from app.api.chat import router as chat_router
from app.api.documents import router as documents_router
from app.api.history import router as history_router
from app.api.notes import router as notes_router
from app.api.quiz import router as quiz_router
from app.api.analytics import router as analytics_router
from app.api.test import router as test_router
from app.services.rag_service import get_embedding_model


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("✅ Matrix Backend starting")
    try:
        await asyncio.to_thread(get_embedding_model)
        print("✅ Embedding model preloaded")
    except Exception as exc:
        print(f"⚠️ Embedding model preload skipped: {exc}")
    yield
    print("🛑 Matrix Backend shutting down")


app = FastAPI(
    title="Matrix AI Study App",
    version="1.0.0",
    lifespan=lifespan,
)


@app.post("/debug/upload")
async def debug_upload(request: Request):
    form = await request.form()

    return {
        "fields": list(form.keys()),
        "content_type": request.headers.get("content-type")
    }


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(upload_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")
app.include_router(documents_router, prefix="/api/v1")
app.include_router(history_router, prefix="/api/v1")
app.include_router(notes_router, prefix="/api/v1")
app.include_router(quiz_router, prefix="/api/v1")
app.include_router(analytics_router, prefix="/api/v1")
app.include_router(test_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "app": "Matrix AI Study App",
        "status": "running 🚀",
        "docs": "/docs",
    }