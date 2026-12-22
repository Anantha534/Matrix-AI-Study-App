from supabase import create_client, Client
from app.core.config import SUPABASE_URL, SUPABASE_KEY, SUPABASE_SERVICE_ROLE_KEY


def _init_supabase() -> Client:
    api_key = SUPABASE_SERVICE_ROLE_KEY or SUPABASE_KEY
    try:
        return create_client(SUPABASE_URL, api_key)
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Supabase client: {e}")


supabase: Client = _init_supabase()