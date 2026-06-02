from supabase import create_client, Client
from app.core.config import SUPABASE_URL, SUPABASE_KEY

def _init_supabase() -> Client:
    try:
        return create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Supabase client: {e}")

supabase: Client = _init_supabase()