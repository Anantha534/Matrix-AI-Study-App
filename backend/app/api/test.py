from fastapi import APIRouter, HTTPException
from app.db.supabase import supabase

router = APIRouter(prefix="/test", tags=["Health"])

@router.get("/health")
def health_check():
    return {"status": "ok", "service": "Matrix AI Backend"}

@router.get("/db")
def test_db():
    try:
        supabase.table("users").select("id").limit(1).execute()
        return {"status": "success", "message": "Supabase connected 🚀"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Supabase connection failed: {str(e)}")