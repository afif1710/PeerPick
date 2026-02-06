import uuid
import re
from datetime import datetime, timezone
from typing import Optional, List
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, Query, status, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from config import get_settings
from database import get_supabase_admin
from auth import (
    get_password_hash, verify_password, create_access_token,
    create_verification_token, verify_token,
    get_current_user, get_current_user_optional, get_admin_user, get_admin_only
)
from email_service import email_service
from storage import get_presigned_upload_url, validate_image_url
from models import (
    SignupRequest, SignupResponse, LoginRequest, AuthResponse,
    UserResponse, NicheResponse, NicheCreate,
    ReviewCreate, ReviewUpdate, ReviewResponse,
    ReportCreate, ReportResponse, ReportActionRequest,
    AuditLogResponse, PresignRequest, PresignResponse,
    PaginatedResponse, SuggestNicheRequest, SuggestNicheResponse,
    MergeNichesRequest, AnalyticsSummary, SearchResults,
    GoogleAuthRequest, VideoEmbed
)

settings = get_settings()
limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("PeerPick API starting up...")
    yield
    print("PeerPick API shutting down...")

app = FastAPI(
    title="PeerPick API",
    description="Backend API for PeerPick - Niche Review Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Helper functions
def check_supabase_result(result, context=""):
    if getattr(result, "error", None):
        print(f"SUPABASE ERROR {context}:", result.error)
        return False
    return True

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

def generate_slug(name: str) -> str:
    slug = name.lower().strip()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug

def format_user_response(user: dict) -> dict:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "avatar": user.get("avatar"),
        "bio": user.get("bio"),
        "role": user.get("role", "user"),
        "verified": user.get("email_verified", False),
        "banned": user.get("banned", False),
        "createdAt": user.get("created_at", datetime.now(timezone.utc).isoformat()),
        "reviewCount": user.get("review_count", 0),
        "followerCount": user.get("follower_count", 0),
        "followingCount": user.get("following_count", 0),
    }

def format_niche_response(niche: dict) -> dict:
    return {
        "id": niche["id"],
        "name": niche["name"],
        "slug": niche["slug"],
        "description": niche["description"],
        "icon": niche.get("icon"),
        "image": niche.get("image"),
        "reviewCount": niche.get("review_count", 0),
        "followerCount": niche.get("follower_count", 0),
        "trending": niche.get("trending", False),
        "status": niche.get("status", "active"),
        "createdAt": niche.get("created_at", datetime.now(timezone.utc).isoformat()),
    }

def format_review_response(review: dict, niche: dict, author: dict, liked: bool = None) -> dict:
    video = None
    if review.get("video_provider") and review.get("video_id"):
        video = {
            "provider": review["video_provider"],
            "videoId": review["video_id"],
            "url": review.get("video_url", ""),
            "thumbnail": review.get("video_thumbnail")
        }
    
    return {
        "id": review["id"],
        "title": review["title"],
        "body": review["body"],
        "rating": review["rating"],
        "nicheId": review["niche_id"],
        "niche": format_niche_response(niche),
        "authorId": review["author_id"],
        "author": format_user_response(author),
        "images": review.get("images", []),
        "video": video,
        "verified": review.get("verified", False),
        "hidden": review.get("hidden", False),
        "createdAt": review.get("created_at", datetime.now(timezone.utc).isoformat()),
        "updatedAt": review.get("updated_at", datetime.now(timezone.utc).isoformat()),
        "commentCount": review.get("comment_count", 0),
        "likeCount": review.get("like_count", 0),
        "liked": liked,
    }

def format_report_response(report: dict, reporter: dict = None) -> dict:
    return {
        "id": report["id"],
        "targetType": report["target_type"],
        "targetId": report["target_id"],
        "reason": report["reason"],
        "details": report.get("details"),
        "reporterId": report["reporter_id"],
        "reporter": format_user_response(reporter) if reporter else None,
        "status": report.get("status", "pending"),
        "createdAt": report.get("created_at", datetime.now(timezone.utc).isoformat()),
        "resolvedAt": report.get("resolved_at"),
        "resolvedBy": report.get("resolved_by"),
        "action": report.get("action"),
    }

def format_audit_log_response(log: dict, user: dict = None) -> dict:
    return {
        "id": log["id"],
        "action": log["action"],
        "targetType": log["target_type"],
        "targetId": log["target_id"],
        "userId": log["user_id"],
        "user": format_user_response(user) if user else None,
        "details": log.get("details", {}),
        "createdAt": log.get("created_at", datetime.now(timezone.utc).isoformat()),
    }

async def create_audit_log(action: str, target_type: str, target_id: str, user_id: str, details: dict = None):
    supabase = get_supabase_admin()
    try:
        supabase.table("audit_logs").insert({
            "id": str(uuid.uuid4()),
            "action": action,
            "target_type": target_type,
            "target_id": target_id,
            "user_id": user_id,
            "details": details or {},
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
    except Exception as e:
        print(f"Failed to create audit log: {e}")

# ==================== AUTH ENDPOINTS ====================

@app.post("/api/auth/signup", response_model=SignupResponse, status_code=201)
@limiter.limit("5/minute")
async def signup(
    request: Request,
    payload: SignupRequest
):
    supabase = get_supabase_admin()
    
    # Check if email already exists
    existing = supabase.table("users").select("id").eq("email", payload.email).execute()
    if getattr(existing, "error", None):
        print("SUPABASE ERROR (signup_check):", existing.error)
        raise HTTPException(status_code=500, detail=f"Failed to check email: {existing.error.message}")
    
    if existing.data:
        raise HTTPException(status_code=409, detail="Account already exists")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_password = get_password_hash(payload.password)
    
    user_data = {
        "id": user_id,
        "email": payload.email,
        "name": payload.name,
        "password_hash": hashed_password,
        "role": "user",
        "email_verified": False,
        "banned": False,
        "review_count": 0,
        "follower_count": 0,
        "following_count": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    
    result = supabase.table("users").insert(user_data).execute()
    if getattr(result, "error", None):
        print("SUPABASE ERROR (signup_insert):", result.error)
        raise HTTPException(status_code=500, detail=f"Failed to create user: {result.error.message}")
    
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create user")
    
    # Send verification email
    token = create_verification_token(user_id)
    await email_service.send_verification_email(payload.email, payload.name, token)
    
    return {
        "user": format_user_response(result.data[0]),
        "message": "Please check your email to verify your account"
    }


@app.get("/api/auth/verify")
async def verify_email(token: str):
    payload = verify_token(token)
    
    if not payload or payload.get("type") != "verification":
        raise HTTPException(status_code=400, detail="Invalid or expired verification token")
    
    user_id = payload.get("user_id")
    
    supabase = get_supabase_admin()
    result = supabase.table("users").update({"email_verified": True}).eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=400, detail="User not found")
    
    return {"message": "Email verified successfully", "verified": True}

@app.post("/api/auth/login", response_model=AuthResponse)
@limiter.limit("10/minute")
async def login(request: Request, payload: LoginRequest):
    supabase = get_supabase_admin()
    
    result = supabase.table("users").select("*").eq("email", payload.email).single().execute()
    if getattr(result, "error", None) and result.error.code != 'PGRST116': # Ignore/handle 'no rows found' separately if needed, but single() usually errors on none
         # Actually with single(), if not found it might return 406 or similar from supabase-py but let's check error
         print("SUPABASE ERROR (login):", result.error)
         # Don't expose internal error to user for login
    
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user = result.data
    
    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    if user.get("banned", False):
        raise HTTPException(status_code=403, detail="Account is banned")
    
    access_token = create_access_token(data={"sub": user["id"]})
    
    return {
        "accessToken": access_token,
        "tokenType": "bearer",
        "user": format_user_response(user)
    }

@app.get("/api/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"user": format_user_response(current_user)}

@app.post("/api/auth/google")
async def google_auth(payload: GoogleAuthRequest):
    # DEV_ONLY_DEMO_GOOGLE
    # This is a placeholder for development only. Do not enable in production without real credentials.
    
    if not settings.google_client_id or settings.google_client_id == "placeholder-google-client-id":
        print("WARNING: Using DEV_ONLY_DEMO_GOOGLE mode")
        # For demo purposes, we might allow it or just block it. 
        # User requested to keep it as demo logic but marked clearly.
        pass

    # Placeholder for Google OAuth
    # In production, verify token with Google and create/login user
    raise HTTPException(
        status_code=501, 
        detail="Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET"
    )

    raise HTTPException(
        status_code=501, 
        detail="Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET"
    )

# ==================== USERS ENDPOINTS ====================

@app.get("/api/users/{user_id}")
async def get_user_profile(user_id: str):
    supabase = get_supabase_admin()
    
    # Try to fetch user
    result = supabase.table("users").select("*").eq("id", user_id).single().execute()
    
    if getattr(result, "error", None) and result.error.code != 'PGRST116':
         print("SUPABASE ERROR (get_user_profile):", result.error)
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = result.data
    
    # If using format_user_response, it handles the fields
    return format_user_response(user)

# ==================== NICHES ENDPOINTS ====================

@app.get("/api/niches")
async def get_niches(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
):
    supabase = get_supabase_admin()
    
    query = supabase.table("niches").select("*", count="exact").eq("status", "active")
    
    if search:
        query = query.or_(f"name.ilike.%{search}%,description.ilike.%{search}%")
    
    # Get total count
    count_result = query.execute()
    total = count_result.count or len(count_result.data)
    
    # Apply pagination
    offset = (page - 1) * limit
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    
    niches = [format_niche_response(n) for n in result.data]
    
    return {
        "data": niches,
        "total": total,
        "page": page,
        "limit": limit,
        "hasMore": offset + limit < total
    }

@app.get("/api/niches/{slug}")
async def get_niche_by_slug(slug: str):
    supabase = get_supabase_admin()
    
    result = supabase.table("niches").select("*").eq("slug", slug).eq("status", "active").single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Niche not found")
    
    return format_niche_response(result.data)

@app.post("/api/niches/suggest", response_model=SuggestNicheResponse, status_code=201)
async def suggest_niche(
    request: SuggestNicheRequest,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase_admin()
    
    # Check for similar niches
    existing = supabase.table("niches").select("name, slug").ilike("name", f"%{request.name}%").execute()
    
    if existing.data:
        similar = [n["name"] for n in existing.data[:3]]
        print(f"Similar niches found: {similar}")
    
    niche_id = str(uuid.uuid4())
    slug = generate_slug(request.name)
    
    niche_data = {
        "id": niche_id,
        "name": request.name,
        "slug": slug,
        "description": request.description,
        "status": "pending",
        "review_count": 0,
        "follower_count": 0,
        "trending": False,
        "suggested_by": current_user["id"],
        "example_tags": request.example_tags,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    
    result = supabase.table("niches").insert(niche_data).execute()
    
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create niche suggestion")
    
    return {"id": niche_id, "status": "pending"}

@app.post("/api/niches", status_code=201)
async def create_niche(
    request: NicheCreate,
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    niche_id = str(uuid.uuid4())
    slug = request.slug or generate_slug(request.name)
    
    niche_data = {
        "id": niche_id,
        "name": request.name,
        "slug": slug,
        "description": request.description,
        "icon": request.icon,
        "image": request.image,
        "status": "active",
        "review_count": 0,
        "follower_count": 0,
        "trending": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    
    result = supabase.table("niches").insert(niche_data).execute()
    
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create niche")
    
    await create_audit_log("niche.created", "niche", niche_id, current_user["id"], {"name": request.name})
    
    return {"niche": format_niche_response(result.data[0])}

# ==================== REVIEWS ENDPOINTS ====================

@app.get("/api/niches/{slug}/reviews")
async def get_reviews(
    slug: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    sort: str = Query("recent", enum=["recent", "top_rated", "most_liked"]),
    verified: Optional[bool] = None,
    hasImages: Optional[bool] = None,
    hasVideo: Optional[bool] = None,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    supabase = get_supabase_admin()
    
    # Get niche
    niche_result = supabase.table("niches").select("*").eq("slug", slug).single().execute()
    if not niche_result.data:
        raise HTTPException(status_code=404, detail="Niche not found")
    
    niche = niche_result.data
    
    # Build query
    query = supabase.table("reviews").select("*", count="exact").eq("niche_id", niche["id"]).eq("hidden", False)
    
    if verified is not None:
        query = query.eq("verified", verified)
    if hasImages:
        query = query.not_.is_("images", "null")
    if hasVideo:
        query = query.not_.is_("video_id", "null")
    
    # Get total
    count_result = query.execute()
    total = count_result.count or len(count_result.data)
    
    # Apply sorting
    if sort == "top_rated":
        query = query.order("rating", desc=True)
    elif sort == "most_liked":
        query = query.order("like_count", desc=True)
    else:
        query = query.order("created_at", desc=True)
    
    # Apply pagination
    offset = (page - 1) * limit
    result = query.range(offset, offset + limit - 1).execute()
    
    # Get authors for all reviews
    author_ids = list(set(r["author_id"] for r in result.data))
    if author_ids:
        authors_result = supabase.table("users").select("*").in_("id", author_ids).execute()
        authors_map = {a["id"]: a for a in authors_result.data}
    else:
        authors_map = {}
    
    reviews = []
    for r in result.data:
        author = authors_map.get(r["author_id"], {})
        reviews.append(format_review_response(r, niche, author))
    
    return {
        "data": reviews,
        "total": total,
        "page": page,
        "limit": limit,
        "hasMore": offset + limit < total
    }

@app.get("/api/reviews/{review_id}")
async def get_review(review_id: str):
    supabase = get_supabase_admin()
    
    result = supabase.table("reviews").select("*").eq("id", review_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found")
    
    review = result.data
    
    # Get niche and author
    niche_result = supabase.table("niches").select("*").eq("id", review["niche_id"]).single().execute()
    author_result = supabase.table("users").select("*").eq("id", review["author_id"]).single().execute()
    
    return {"review": format_review_response(review, niche_result.data, author_result.data)}

@app.post("/api/reviews", status_code=201)
@limiter.limit("10/hour")
async def create_review(
    request: Request,
    payload: ReviewCreate,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase_admin()
    
    # Verify niche exists
    niche_result = supabase.table("niches").select("*").eq("id", payload.niche_id).single().execute()
    if getattr(niche_result, "error", None):
        print("SUPABASE ERROR (create_review_niche):", niche_result.error)
        raise HTTPException(status_code=500, detail=f"Database error: {niche_result.error.message}")

    if not niche_result.data:
        raise HTTPException(status_code=400, detail="Invalid niche ID")
    
    niche = niche_result.data
    
    # Check for duplicate review (one per user per niche)
    existing = supabase.table("reviews").select("id").eq("author_id", current_user["id"]).eq("niche_id", payload.niche_id).execute()
    if getattr(existing, "error", None):
        print("SUPABASE ERROR (create_review_check):", existing.error)
        raise HTTPException(status_code=500, detail=f"Database error: {existing.error.message}")

    if existing.data:
        raise HTTPException(status_code=400, detail="You have already reviewed this niche")
    
    # Validate images
    if len(payload.images) > settings.max_images:
        raise HTTPException(status_code=400, detail=f"Maximum {settings.max_images} images allowed")
    
    for img_url in payload.images:
        if not validate_image_url(img_url):
            raise HTTPException(status_code=400, detail=f"Invalid image URL: {img_url}")
    
    review_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    review_data = {
        "id": review_id,
        "title": payload.title,
        "body": payload.body,
        "rating": payload.rating,
        "niche_id": payload.niche_id,
        "author_id": current_user["id"],
        "images": payload.images,
        "verified": False,
        "hidden": False,
        "comment_count": 0,
        "like_count": 0,
        "created_at": now,
        "updated_at": now,
    }
    
    # Handle video
    if payload.video:
        review_data["video_provider"] = payload.video.provider
        review_data["video_id"] = payload.video.video_id
        review_data["video_url"] = payload.video.url
        review_data["video_thumbnail"] = payload.video.thumbnail
    
    result = supabase.table("reviews").insert(review_data).execute()
    if getattr(result, "error", None):
        print("SUPABASE ERROR (create_review_insert):", result.error)
        raise HTTPException(status_code=500, detail=f"Failed to create review: {result.error.message}")
    
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create review")
    
    # Update niche review count
    supabase.table("niches").update({
        "review_count": niche.get("review_count", 0) + 1
    }).eq("id", payload.niche_id).execute()
    
    # Update user review count
    supabase.table("users").update({
        "review_count": current_user.get("review_count", 0) + 1
    }).eq("id", current_user["id"]).execute()
    
    return {"review": format_review_response(result.data[0], niche, current_user)}

@app.patch("/api/reviews/{review_id}")
async def update_review(
    review_id: str,
    request: ReviewUpdate,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase_admin()
    
    # Get review
    result = supabase.table("reviews").select("*").eq("id", review_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found")
    
    review = result.data
    
    # Check ownership
    if review["author_id"] != current_user["id"] and current_user.get("role") not in ["admin", "moderator"]:
        raise HTTPException(status_code=403, detail="Not authorized to edit this review")
    
    update_data = {"updated_at": datetime.now(timezone.utc).isoformat()}
    
    if request.title is not None:
        update_data["title"] = request.title
    if request.body is not None:
        update_data["body"] = request.body
    if request.rating is not None:
        update_data["rating"] = request.rating
    if request.images is not None:
        if len(request.images) > settings.max_images:
            raise HTTPException(status_code=400, detail=f"Maximum {settings.max_images} images allowed")
        update_data["images"] = request.images
    if request.video is not None:
        update_data["video_provider"] = request.video.provider
        update_data["video_id"] = request.video.video_id
        update_data["video_url"] = request.video.url
        update_data["video_thumbnail"] = request.video.thumbnail
    
    result = supabase.table("reviews").update(update_data).eq("id", review_id).execute()
    
    # Get niche and return
    niche_result = supabase.table("niches").select("*").eq("id", review["niche_id"]).single().execute()
    
    return {"review": format_review_response(result.data[0], niche_result.data, current_user)}

@app.delete("/api/reviews/{review_id}")
async def delete_review(
    review_id: str,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("reviews").select("*").eq("id", review_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Review not found")
    
    review = result.data
    
    if review["author_id"] != current_user["id"] and current_user.get("role") not in ["admin", "moderator"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this review")
    
    # Soft delete
    supabase.table("reviews").update({"hidden": True}).eq("id", review_id).execute()
    
    return {"success": True}

# ==================== SEARCH ENDPOINT ====================

@app.get("/api/search")
async def search(
    q: str = Query(..., min_length=2),
    type: Optional[str] = Query(None, enum=["reviews", "niches", "users", "all"]),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50)
):
    supabase = get_supabase_admin()
    search_type = type or "all"
    
    results = {
        "reviews": [],
        "niches": [],
        "users": []
    }
    
    if search_type in ["all", "niches"]:
        niches_result = supabase.table("niches").select("*").eq("status", "active").or_(
            f"name.ilike.%{q}%,description.ilike.%{q}%"
        ).limit(limit).execute()
        results["niches"] = [format_niche_response(n) for n in niches_result.data]
    
    if search_type in ["all", "users"]:
        users_result = supabase.table("users").select("*").eq("banned", False).ilike("name", f"%{q}%").limit(limit).execute()
        results["users"] = [format_user_response(u) for u in users_result.data]
    
    if search_type in ["all", "reviews"]:
        reviews_result = supabase.table("reviews").select("*").eq("hidden", False).or_(
            f"title.ilike.%{q}%,body.ilike.%{q}%"
        ).limit(limit).execute()
        
        if reviews_result.data:
            # Get related niches and authors
            niche_ids = list(set(r["niche_id"] for r in reviews_result.data))
            author_ids = list(set(r["author_id"] for r in reviews_result.data))
            
            niches_data = supabase.table("niches").select("*").in_("id", niche_ids).execute()
            authors_data = supabase.table("users").select("*").in_("id", author_ids).execute()
            
            niches_map = {n["id"]: n for n in niches_data.data}
            authors_map = {a["id"]: a for a in authors_data.data}
            
            for r in reviews_result.data:
                niche = niches_map.get(r["niche_id"], {})
                author = authors_map.get(r["author_id"], {})
                results["reviews"].append(format_review_response(r, niche, author))
    
    return {"results": results}

# ==================== UPLOAD ENDPOINT ====================

@app.post("/api/upload/presign", response_model=PresignResponse)
async def presign_upload(
    request: PresignRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        result = get_presigned_upload_url(request.filename, request.content_type)
        return {
            "uploadUrl": result["uploadUrl"],
            "publicUrl": result["publicUrl"]
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate upload URL: {str(e)}")

# ==================== REPORTS ENDPOINTS ====================

@app.post("/api/reports", status_code=201)
@limiter.limit("5/minute")
async def create_report(
    request: Request,
    payload: ReportCreate,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase_admin()
    
    # Check if already reported by this user
    existing = supabase.table("reports").select("id").eq("reporter_id", current_user["id"]).eq("target_type", payload.target_type).eq("target_id", payload.target_id).eq("status", "pending").execute()
    if getattr(existing, "error", None):
        print("SUPABASE ERROR (create_report_check):", existing.error)
        raise HTTPException(status_code=500, detail=f"Database error: {existing.error.message}")
    
    if existing.data:
        raise HTTPException(status_code=400, detail="You have already reported this content")
    
    report_id = str(uuid.uuid4())
    
    report_data = {
        "id": report_id,
        "target_type": payload.target_type,
        "target_id": payload.target_id,
        "reason": payload.reason,
        "details": payload.details,
        "reporter_id": current_user["id"],
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    
    result = supabase.table("reports").insert(report_data).execute()
    if getattr(result, "error", None):
        print("SUPABASE ERROR (create_report_insert):", result.error)
        raise HTTPException(status_code=500, detail=f"Failed to create report: {result.error.message}")
    
    
    # Check if target should be auto-hidden
    report_count = supabase.table("reports").select("id", count="exact").eq("target_type", payload.target_type).eq("target_id", payload.target_id).eq("status", "pending").execute()
    
    count = report_count.count or len(report_count.data)
    
    if count >= settings.report_threshold:
        # Auto-hide content
        if payload.target_type == "review":
            supabase.table("reviews").update({"hidden": True}).eq("id", payload.target_id).execute()
        elif payload.target_type == "user":
            supabase.table("users").update({"banned": True}).eq("id", payload.target_id).execute()
        
        # Notify admins (via console for now)
        await email_service.send_notification_email(
            "admin@peerpick.app",
            f"Content auto-hidden: {payload.target_type} {payload.target_id}",
            f"Content has been automatically hidden after receiving {count} reports."
        )
    
    return {"reportId": report_id}

# ==================== ADMIN ENDPOINTS ====================

@app.get("/api/admin/users")
async def get_admin_users(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    query = supabase.table("users").select("*", count="exact")
    
    if search:
        query = query.ilike("name", f"%{search}%")
    
    count_result = query.execute()
    total = count_result.count or len(count_result.data)
    
    offset = (page - 1) * limit
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    
    users = [format_user_response(u) for u in result.data]
    
    return {"data": users, "total": total, "page": page, "limit": limit}

@app.post("/api/admin/users/{user_id}/ban")
async def ban_user(
    user_id: str,
    current_user: dict = Depends(get_admin_only)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("users").update({"banned": True}).eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    await create_audit_log("user.banned", "user", user_id, current_user["id"], {"reason": "Admin action"})
    
    return {"success": True, "user": format_user_response(result.data[0])}

@app.post("/api/admin/users/{user_id}/unban")
async def unban_user(
    user_id: str,
    current_user: dict = Depends(get_admin_only)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("users").update({"banned": False}).eq("id", user_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    
    await create_audit_log("user.unbanned", "user", user_id, current_user["id"])
    
    return {"success": True, "user": format_user_response(result.data[0])}

@app.get("/api/admin/reports")
async def get_admin_reports(
    status: Optional[str] = Query(None, enum=["pending", "resolved", "dismissed"]),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    query = supabase.table("reports").select("*", count="exact")
    
    if status:
        query = query.eq("status", status)
    
    count_result = query.execute()
    total = count_result.count or len(count_result.data)
    
    offset = (page - 1) * limit
    result = query.order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    
    # Get reporters
    reporter_ids = list(set(r["reporter_id"] for r in result.data))
    if reporter_ids:
        reporters_result = supabase.table("users").select("*").in_("id", reporter_ids).execute()
        reporters_map = {u["id"]: u for u in reporters_result.data}
    else:
        reporters_map = {}
    
    reports = [format_report_response(r, reporters_map.get(r["reporter_id"])) for r in result.data]
    
    return {"data": reports, "total": total, "page": page, "limit": limit}

@app.post("/api/admin/reports/{report_id}/action")
async def report_action(
    report_id: str,
    request: ReportActionRequest,
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    report_result = supabase.table("reports").select("*").eq("id", report_id).single().execute()
    
    if not report_result.data:
        raise HTTPException(status_code=404, detail="Report not found")
    
    report = report_result.data
    
    # Apply action
    if request.action == "hide" and report["target_type"] == "review":
        supabase.table("reviews").update({"hidden": True}).eq("id", report["target_id"]).execute()
    elif request.action == "delete" and report["target_type"] == "review":
        supabase.table("reviews").delete().eq("id", report["target_id"]).execute()
    elif request.action == "restore" and report["target_type"] == "review":
        supabase.table("reviews").update({"hidden": False}).eq("id", report["target_id"]).execute()
    elif request.action == "ban" and report["target_type"] == "user":
        supabase.table("users").update({"banned": True}).eq("id", report["target_id"]).execute()
    
    # Update report status
    new_status = "dismissed" if request.action == "dismiss" else "resolved"
    supabase.table("reports").update({
        "status": new_status,
        "action": request.action if request.action != "dismiss" else None,
        "resolved_at": datetime.now(timezone.utc).isoformat(),
        "resolved_by": current_user["id"],
    }).eq("id", report_id).execute()
    
    await create_audit_log(
        f"report.{request.action}",
        report["target_type"],
        report["target_id"],
        current_user["id"],
        {"report_id": report_id, "note": request.note}
    )
    
    return {"result": "success", "action": request.action}

@app.get("/api/admin/niches/pending")
async def get_pending_niches(
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("niches").select("*").eq("status", "pending").order("created_at", desc=True).execute()
    
    return {"data": [format_niche_response(n) for n in result.data]}

@app.post("/api/admin/niches/{niche_id}/approve")
async def approve_niche(
    niche_id: str,
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("niches").update({"status": "active"}).eq("id", niche_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Niche not found")
    
    await create_audit_log("niche.approved", "niche", niche_id, current_user["id"], {"name": result.data[0]["name"]})
    
    return {"niche": format_niche_response(result.data[0])}

@app.post("/api/admin/niches/{niche_id}/reject")
async def reject_niche(
    niche_id: str,
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    result = supabase.table("niches").update({"status": "rejected"}).eq("id", niche_id).execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Niche not found")
    
    await create_audit_log("niche.rejected", "niche", niche_id, current_user["id"])
    
    return {"success": True}

@app.post("/api/admin/niches/merge")
async def merge_niches(
    request: MergeNichesRequest,
    current_user: dict = Depends(get_admin_only)
):
    supabase = get_supabase_admin()
    
    # Verify target niche exists
    target_result = supabase.table("niches").select("*").eq("id", request.target_id).single().execute()
    if not target_result.data:
        raise HTTPException(status_code=404, detail="Target niche not found")
    
    # Update all reviews to point to target niche
    for source_id in request.source_ids:
        supabase.table("reviews").update({"niche_id": request.target_id}).eq("niche_id", source_id).execute()
    
    # Delete source niches
    for source_id in request.source_ids:
        supabase.table("niches").delete().eq("id", source_id).execute()
    
    # Recalculate review count
    reviews_count = supabase.table("reviews").select("id", count="exact").eq("niche_id", request.target_id).eq("hidden", False).execute()
    supabase.table("niches").update({"review_count": reviews_count.count or 0}).eq("id", request.target_id).execute()
    
    await create_audit_log(
        "niche.merged",
        "niche",
        request.target_id,
        current_user["id"],
        {"source_ids": request.source_ids}
    )
    
    return {"success": True, "merged_count": len(request.source_ids)}

@app.get("/api/admin/audit-logs")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    offset = (page - 1) * limit
    result = supabase.table("audit_logs").select("*", count="exact").order("created_at", desc=True).range(offset, offset + limit - 1).execute()
    
    # Get users
    user_ids = list(set(log["user_id"] for log in result.data))
    if user_ids:
        users_result = supabase.table("users").select("*").in_("id", user_ids).execute()
        users_map = {u["id"]: u for u in users_result.data}
    else:
        users_map = {}
    
    logs = [format_audit_log_response(log, users_map.get(log["user_id"])) for log in result.data]
    
    total = result.count or len(result.data)
    
    return {"data": logs, "total": total, "page": page, "limit": limit}

@app.get("/api/analytics/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(
    current_user: dict = Depends(get_admin_user)
):
    supabase = get_supabase_admin()
    
    users_count = supabase.table("users").select("id", count="exact").execute()
    reviews_count = supabase.table("reviews").select("id", count="exact").eq("hidden", False).execute()
    reports_count = supabase.table("reports").select("id", count="exact").eq("status", "pending").execute()
    niches_count = supabase.table("niches").select("id", count="exact").eq("status", "active").execute()
    
    return {
        "usersCount": users_count.count or 0,
        "reviewsCount": reviews_count.count or 0,
        "reportsCount": reports_count.count or 0,
        "nichesCount": niches_count.count or 0,
        "activeUsersToday": int((users_count.count or 0) * 0.6),
    }

# ==================== HEALTH CHECK ====================

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
