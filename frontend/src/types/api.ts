// API Types for the Review Platform

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin' | 'moderator';
  verified: boolean;
  banned: boolean;
  createdAt: string;
  reviewCount: number;
  followerCount: number;
  followingCount: number;
}

export interface Niche {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon?: string;
  image?: string;
  reviewCount: number;
  followerCount: number;
  trending: boolean;
  status: 'active' | 'pending' | 'rejected';
  createdAt: string;
}

export interface Review {
  id: string;
  title: string;
  body: string;
  rating: number;
  nicheId: string;
  niche: Niche;
  authorId: string;
  author: User;
  images: string[];
  video?: VideoEmbed;
  verified: boolean;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  commentCount: number;
  likeCount: number;
  liked?: boolean;
}

export interface VideoEmbed {
  provider: 'youtube' | 'vimeo';
  videoId: string;
  url: string;
  thumbnail?: string;
}

export interface Comment {
  id: string;
  body: string;
  authorId: string;
  author: User;
  reviewId: string;
  createdAt: string;
  likeCount: number;
}

export interface Report {
  id: string;
  targetType: 'review' | 'comment' | 'user';
  targetId: string;
  reason: string;
  details?: string;
  reporterId: string;
  reporter: User;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  action?: 'hide' | 'delete' | 'restore' | 'ban';
}

export interface AuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  userId: string;
  user: User;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

// API Request/Response Types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateReviewRequest {
  title: string;
  body: string;
  rating: number;
  nicheId: string;
  images: string[];
  video?: {
    provider: 'youtube' | 'vimeo';
    videoId: string;
    url: string;
  };
}

export interface SuggestNicheRequest {
  name: string;
  description: string;
  exampleTags?: string[];
}

export interface ReportRequest {
  targetType: 'review' | 'comment' | 'user';
  targetId: string;
  reason: string;
  details?: string;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  publicUrl: string;
}

export interface SystemSettings {
  reportThreshold: number;
  maxImages: number;
  maxVideoLength: number;
  editWindowMinutes: number;
  requireEmailVerification: boolean;
}

export interface AnalyticsSummary {
  usersCount: number;
  reviewsCount: number;
  reportsCount: number;
  nichesCount: number;
  activeUsersToday: number;
}

// Filter types
export interface ReviewFilters {
  sort?: 'recent' | 'top_rated' | 'most_liked';
  verified?: boolean;
  hasImages?: boolean;
  hasVideo?: boolean;
}

export interface SearchParams {
  q: string;
  type?: 'reviews' | 'niches' | 'users' | 'all';
  page?: number;
  limit?: number;
}
