import uuid
from datetime import datetime, timedelta, timezone
from config import get_settings
from database import get_supabase_admin

settings = get_settings()

def get_presigned_upload_url(filename: str, content_type: str) -> dict:
    """Generate presigned URL for file upload to Supabase Storage"""
    
    # Validate file extension
    allowed_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.mov'}
    ext = '.' + filename.rsplit('.', 1)[-1].lower() if '.' in filename else ''
    
    if ext not in allowed_extensions:
        raise ValueError(f"File type not allowed. Allowed: {', '.join(allowed_extensions)}")
    
    # Validate content type
    allowed_content_types = {
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/quicktime'
    }
    if content_type not in allowed_content_types:
        raise ValueError(f"Content type not allowed: {content_type}")
    
    # Generate unique filename
    unique_id = str(uuid.uuid4())
    timestamp = datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')
    unique_filename = f"{timestamp}_{unique_id}{ext}"
    file_path = f"uploads/{unique_filename}"
    
    supabase = get_supabase_admin()
    
    # Create signed upload URL
    try:
        result = supabase.storage.from_(settings.storage_bucket_name).create_signed_upload_url(file_path)
        
        upload_url = result.get('signed_url') or result.get('signedURL') or result.get('signedUrl')
        
        if not upload_url:
            # Fallback: construct the URL manually if signed URL generation fails
            upload_url = f"{settings.supabase_url}/storage/v1/object/{settings.storage_bucket_name}/{file_path}"
        
        # Public URL for accessing the file after upload
        public_url = f"{settings.supabase_url}/storage/v1/object/public/{settings.storage_bucket_name}/{file_path}"
        
        return {
            "uploadUrl": upload_url,
            "publicUrl": public_url,
            "path": file_path,
            "token": result.get('token', '')
        }
    except Exception as e:
        print(f"Storage error: {e}")
        # Fallback URLs
        public_url = f"{settings.supabase_url}/storage/v1/object/public/{settings.storage_bucket_name}/{file_path}"
        upload_url = f"{settings.supabase_url}/storage/v1/object/{settings.storage_bucket_name}/{file_path}"
        
        return {
            "uploadUrl": upload_url,
            "publicUrl": public_url,
            "path": file_path,
            "token": ""
        }

def validate_image_url(url: str) -> bool:
    """Validate that an image URL belongs to our storage bucket"""
    if not url:
        return False
    
    valid_prefixes = [
        f"{settings.supabase_url}/storage/v1/object/public/{settings.storage_bucket_name}",
        f"{settings.supabase_url}/storage/v1/object/{settings.storage_bucket_name}",
        "https://images.unsplash.com",  # Allow Unsplash for seed data
    ]
    
    return any(url.startswith(prefix) for prefix in valid_prefixes)
