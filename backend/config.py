from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    storage_bucket_name: str = "review-images"
    secret_key: str
    access_token_expire_minutes: int = 1440
    refresh_token_expire_days: int = 30
    frontend_url: str = "http://localhost:5173"
    report_threshold: int = 3
    max_images: int = 6
    google_client_id: str = ""
    google_client_secret: str = ""

    # SMTP Settings
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    
    class Config:
        env_file = ".env"
        case_sensitive = False

@lru_cache()
def get_settings() -> Settings:
    return Settings()
