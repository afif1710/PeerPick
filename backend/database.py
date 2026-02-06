from supabase import create_client, Client
from config import get_settings

settings = get_settings()

# Admin client with service role key for administrative operations
supabase_admin: Client = create_client(
    settings.supabase_url,
    settings.supabase_service_role_key
)

# Public client with anon key for regular operations
supabase: Client = create_client(
    settings.supabase_url,
    settings.supabase_anon_key
)

def get_supabase() -> Client:
    return supabase

def get_supabase_admin() -> Client:
    return supabase_admin
