import socket
from urllib.parse import urlparse
from supabase import create_client, Client
from app.core.config import SUPABASE_URL, SUPABASE_KEY, SUPABASE_SERVICE_ROLE_KEY


def _init_supabase() -> Client:
    api_key = SUPABASE_SERVICE_ROLE_KEY or SUPABASE_KEY
    try:
        return create_client(SUPABASE_URL, api_key)
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Supabase client: {e}")


def check_supabase_connection(client: Client | None = None) -> dict:
    """Safely diagnose Supabase DNS and database connectivity without exposing credentials."""
    parsed = urlparse(SUPABASE_URL)
    host = parsed.hostname or "unknown"
    port = parsed.port or (443 if parsed.scheme == "https" else 80)

    try:
        socket.getaddrinfo(host, port)
        dns_resolved = True
    except socket.gaierror:
        return {
            "connected": False,
            "host": host,
            "dns_resolved": False,
            "error_type": "dns_resolution_failed",
            "message": (
                f"DNS resolution failed for Supabase host '{host}'. "
                "Verify SUPABASE_URL in backend/.env, check that the Supabase project is active, "
                "and confirm network connectivity."
            ),
        }

    target_client = client or supabase
    try:
        target_client.table("users").select("id").limit(1).execute()
        return {
            "connected": True,
            "host": host,
            "dns_resolved": dns_resolved,
            "error_type": None,
            "message": "Supabase connection healthy.",
        }
    except Exception as exc:
        return {
            "connected": False,
            "host": host,
            "dns_resolved": dns_resolved,
            "error_type": "database_query_failed",
            "message": f"Supabase query failed for host '{host}': {type(exc).__name__}",
        }


supabase: Client = _init_supabase()
