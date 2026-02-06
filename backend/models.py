from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Literal
from datetime import datetime

# Base models
class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    avatar: Optional[str] = None
    bio: Optional[str] = None
    role: Literal['user', 'admin', 'moderator'] = 'user'
    verified: bool = False
    banned: bool = False
    created_at: str = Field(alias='createdAt')
    review_count: int = Field(default=0, alias='reviewCount')
    follower_count: int = Field(default=0, alias='followerCount')
    following_count: int = Field(default=0, alias='followingCount')

    class Config:
        from_attributes = True
        populate_by_name = True

class ProfileUpdate(BaseModel):
    """Model for updating user profile."""
    name: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None

class VideoEmbed(BaseModel):
    provider: Literal['youtube', 'vimeo']
    video_id: str = Field(alias='videoId')
    url: str
    thumbnail: Optional[str] = None

    class Config:
        populate_by_name = True

class NicheBase(BaseModel):
    name: str
    description: str

class NicheCreate(NicheBase):
    slug: Optional[str] = None
    icon: Optional[str] = None
    image: Optional[str] = None

class NicheResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    icon: Optional[str] = None
    image: Optional[str] = None
    review_count: int = Field(default=0, alias='reviewCount')
    follower_count: int = Field(default=0, alias='followerCount')
    trending: bool = False
    status: Literal['active', 'pending', 'rejected'] = 'active'
    created_at: str = Field(alias='createdAt')

    class Config:
        from_attributes = True
        populate_by_name = True

class ReviewBase(BaseModel):
    title: str
    body: str
    rating: int = Field(ge=1, le=5)
    niche_id: str = Field(alias='nicheId')
    images: List[str] = Field(default_factory=list, max_length=6)
    video: Optional[VideoEmbed] = None

    class Config:
        populate_by_name = True

class ReviewCreate(ReviewBase):
    pass

class ReviewUpdate(BaseModel):
    title: Optional[str] = None
    body: Optional[str] = None
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    images: Optional[List[str]] = None
    video: Optional[VideoEmbed] = None

class ReviewResponse(BaseModel):
    id: str
    title: str
    body: str
    rating: int
    niche_id: str = Field(alias='nicheId')
    niche: NicheResponse
    author_id: str = Field(alias='authorId')
    author: UserResponse
    images: List[str] = []
    video: Optional[VideoEmbed] = None
    verified: bool = False
    hidden: bool = False
    created_at: str = Field(alias='createdAt')
    updated_at: str = Field(alias='updatedAt')
    comment_count: int = Field(default=0, alias='commentCount')
    like_count: int = Field(default=0, alias='likeCount')
    liked: Optional[bool] = None

    class Config:
        from_attributes = True
        populate_by_name = True

class ReportBase(BaseModel):
    target_type: Literal['review', 'comment', 'user'] = Field(alias='targetType')
    target_id: str = Field(alias='targetId')
    reason: str
    details: Optional[str] = None

    class Config:
        populate_by_name = True

class ReportCreate(ReportBase):
    pass

class ReportResponse(BaseModel):
    id: str
    target_type: str = Field(alias='targetType')
    target_id: str = Field(alias='targetId')
    reason: str
    details: Optional[str] = None
    reporter_id: str = Field(alias='reporterId')
    reporter: Optional[UserResponse] = None
    status: Literal['pending', 'resolved', 'dismissed'] = 'pending'
    created_at: str = Field(alias='createdAt')
    resolved_at: Optional[str] = Field(default=None, alias='resolvedAt')
    resolved_by: Optional[str] = Field(default=None, alias='resolvedBy')
    action: Optional[Literal['hide', 'delete', 'restore', 'ban']] = None

    class Config:
        from_attributes = True
        populate_by_name = True

class AuditLogResponse(BaseModel):
    id: str
    action: str
    target_type: str = Field(alias='targetType')
    target_id: str = Field(alias='targetId')
    user_id: str = Field(alias='userId')
    user: Optional[UserResponse] = None
    details: dict = {}
    created_at: str = Field(alias='createdAt')

    class Config:
        from_attributes = True
        populate_by_name = True

# Request/Response models
class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    access_token: str = Field(alias='accessToken')
    token_type: str = Field(default='bearer', alias='tokenType')
    user: UserResponse

    class Config:
        populate_by_name = True

class SignupResponse(BaseModel):
    user: UserResponse
    message: str = "Please check your email to verify your account"

class PresignRequest(BaseModel):
    filename: str
    content_type: str = Field(alias='contentType')

    class Config:
        populate_by_name = True

class PresignResponse(BaseModel):
    upload_url: str = Field(alias='uploadUrl')
    public_url: str = Field(alias='publicUrl')

    class Config:
        populate_by_name = True

class PaginatedResponse(BaseModel):
    data: List
    total: int
    page: int
    limit: int
    has_more: bool = Field(alias='hasMore')

    class Config:
        populate_by_name = True

class SuggestNicheRequest(BaseModel):
    name: str
    description: str
    example_tags: Optional[List[str]] = Field(default=None, alias='exampleTags')

    class Config:
        populate_by_name = True

class SuggestNicheResponse(BaseModel):
    id: str
    status: str = 'pending'

class ReportActionRequest(BaseModel):
    action: Literal['hide', 'delete', 'restore', 'ban', 'dismiss']
    note: Optional[str] = None

class MergeNichesRequest(BaseModel):
    source_ids: List[str] = Field(alias='sourceIds')
    target_id: str = Field(alias='targetId')

    class Config:
        populate_by_name = True

class AnalyticsSummary(BaseModel):
    users_count: int = Field(alias='usersCount')
    reviews_count: int = Field(alias='reviewsCount')
    reports_count: int = Field(alias='reportsCount')
    niches_count: int = Field(alias='nichesCount')
    active_users_today: int = Field(alias='activeUsersToday')

    class Config:
        populate_by_name = True

class SearchResults(BaseModel):
    reviews: List[ReviewResponse] = []
    niches: List[NicheResponse] = []
    users: List[UserResponse] = []

class GoogleAuthRequest(BaseModel):
    """Legacy - kept for compatibility but deprecated."""
    token: str

class OAuthRequest(BaseModel):
    """OAuth request with explicit intent for signup vs signin."""
    provider: Literal['google'] = 'google'
    intent: Literal['signup', 'signin']
    token: str  # Access token from OAuth flow
