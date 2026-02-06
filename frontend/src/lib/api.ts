import {
  User, Niche, Review, PaginatedResponse, AuthResponse,
  PresignedUrlResponse, Report, AuditLog, AnalyticsSummary,
  ReviewFilters, SystemSettings
} from '@/types/api';
import {
  niches, pendingNiches, allReviews, users, reports,
  auditLogs, currentUser
} from '@/data/seed';

// API Base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Simulated delay for realistic feel
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// API Client wrapper
class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // If no base URL, use mock data
    if (!this.baseUrl) {
      return this.mockRequest<T>(endpoint, options);
    }

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Parse error body for detailed messages
      let errorBody: { detail?: string } = {};
      try {
        errorBody = await response.json();
      } catch {
        // Ignore JSON parse errors
      }
      const error = new Error(errorBody.detail || `API Error: ${response.status}`) as Error & { status: number; detail?: string };
      error.status = response.status;
      error.detail = errorBody.detail;
      throw error;
    }

    return response.json();
  }

  // Mock API responses when no backend is available
  private async mockRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    await delay(300 + Math.random() * 200);

    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body as string) : null;

    // Auth endpoints
    if (endpoint === '/api/auth/login' && method === 'POST') {
      return {
        accessToken: 'mock-jwt-token-' + Date.now(),
        user: currentUser,
      } as T;
    }

    if (endpoint === '/api/auth/signup' && method === 'POST') {
      return {
        user: { ...currentUser, email: body.email, name: body.name },
        message: 'Please check your email to verify your account',
      } as T;
    }

    if (endpoint === '/api/auth/me') {
      return { user: currentUser } as T;
    }

    // User profile endpoint (fetch user by ID)
    if (endpoint.match(/^\/api\/users\/[\w-]+$/) && method === 'GET') {
      const userId = endpoint.split('/').pop();
      const user = users.find(u => u.id === userId);
      if (!user) throw new Error('User not found');
      return user as T;
    }

    // Niches endpoints
    if (endpoint.startsWith('/api/niches') && method === 'GET') {
      const url = new URL(endpoint, 'http://localhost');
      const search = url.searchParams.get('search') || '';
      const page = parseInt(url.searchParams.get('page') || '1');
      const limit = parseInt(url.searchParams.get('limit') || '20');

      let filtered = niches.filter(n => n.status === 'active');
      if (search) {
        filtered = filtered.filter(n =>
          n.name.toLowerCase().includes(search.toLowerCase()) ||
          n.description.toLowerCase().includes(search.toLowerCase())
        );
      }

      const start = (page - 1) * limit;
      const data = filtered.slice(start, start + limit);

      return {
        data,
        total: filtered.length,
        page,
        limit,
        hasMore: start + limit < filtered.length,
      } as T;
    }

    if (endpoint === '/api/niches/suggest' && method === 'POST') {
      return {
        id: 'pending-' + Date.now(),
        status: 'pending',
      } as T;
    }

    // Reviews endpoints
    if (endpoint.match(/\/api\/niches\/[\w-]+\/reviews/) && method === 'GET') {
      const slug = endpoint.split('/')[3];
      const url = new URL(endpoint, 'http://localhost');
      const page = parseInt(url.searchParams.get('page') || '1');
      const limit = parseInt(url.searchParams.get('limit') || '10');
      const sort = url.searchParams.get('sort') || 'recent';
      const verified = url.searchParams.get('verified') === 'true';
      const hasImages = url.searchParams.get('hasImages') === 'true';
      const hasVideo = url.searchParams.get('hasVideo') === 'true';

      let filtered = allReviews.filter(r => r.niche.slug === slug && !r.hidden);

      if (verified) filtered = filtered.filter(r => r.verified);
      if (hasImages) filtered = filtered.filter(r => r.images.length > 0);
      if (hasVideo) filtered = filtered.filter(r => r.video);

      if (sort === 'top_rated') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (sort === 'most_liked') {
        filtered.sort((a, b) => b.likeCount - a.likeCount);
      } else {
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      const start = (page - 1) * limit;
      const data = filtered.slice(start, start + limit);

      return {
        data,
        total: filtered.length,
        page,
        limit,
        hasMore: start + limit < filtered.length,
      } as T;
    }

    if (endpoint.match(/\/api\/reviews\/\d+/) && method === 'GET') {
      const id = endpoint.split('/').pop();
      const review = allReviews.find(r => r.id === id);
      if (!review) throw new Error('Review not found');
      return { review } as T;
    }

    if (endpoint === '/api/reviews' && method === 'POST') {
      const newReview: Review = {
        id: String(Date.now()),
        ...body,
        author: currentUser,
        niche: niches.find(n => n.id === body.nicheId) || niches[0],
        verified: false,
        hidden: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        commentCount: 0,
        likeCount: 0,
      };
      return { review: newReview } as T;
    }

    // Search endpoint
    if (endpoint.startsWith('/api/search')) {
      const url = new URL(endpoint, 'http://localhost');
      const q = url.searchParams.get('q') || '';
      const type = url.searchParams.get('type') || 'all';

      const results: { reviews: Review[]; niches: Niche[]; users: User[] } = {
        reviews: [],
        niches: [],
        users: [],
      };

      if (type === 'all' || type === 'reviews') {
        results.reviews = allReviews.filter(r =>
          r.title.toLowerCase().includes(q.toLowerCase()) ||
          r.body.toLowerCase().includes(q.toLowerCase())
        ).slice(0, 10);
      }

      if (type === 'all' || type === 'niches') {
        results.niches = niches.filter(n =>
          n.name.toLowerCase().includes(q.toLowerCase()) ||
          n.description.toLowerCase().includes(q.toLowerCase())
        ).slice(0, 10);
      }

      if (type === 'all' || type === 'users') {
        results.users = users.filter(u =>
          u.name.toLowerCase().includes(q.toLowerCase())
        ).slice(0, 10);
      }

      return { results } as T;
    }

    // Upload presign endpoint
    if (endpoint === '/api/upload/presign' && method === 'POST') {
      const mockId = Date.now();
      return {
        uploadUrl: `https://mock-storage.example.com/upload/${mockId}`,
        publicUrl: `https://mock-cdn.example.com/images/${mockId}.jpg`,
      } as T;
    }

    // Reports endpoints
    if (endpoint === '/api/reports' && method === 'POST') {
      return { reportId: 'report-' + Date.now() } as T;
    }

    // Admin endpoints
    if (endpoint === '/api/admin/reports') {
      return { data: reports } as T;
    }

    if (endpoint === '/api/admin/users') {
      return { data: users } as T;
    }

    if (endpoint === '/api/admin/niches/pending') {
      return { data: pendingNiches } as T;
    }

    if (endpoint === '/api/admin/audit-logs') {
      return { data: auditLogs } as T;
    }

    if (endpoint === '/api/analytics/summary') {
      return {
        usersCount: users.length,
        reviewsCount: allReviews.length,
        reportsCount: reports.filter(r => r.status === 'pending').length,
        nichesCount: niches.length,
        activeUsersToday: Math.floor(users.length * 0.6),
      } as T;
    }

    throw new Error(`Unknown endpoint: ${endpoint}`);
  }

  // Public API methods
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async signup(email: string, password: string, name: string) {
    return this.request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async googleAuth(token: string): Promise<AuthResponse> {
    // Legacy method - defaults to signin intent
    return this.oauthSignin('google', token);
  }

  async oauthSignup(provider: 'google', token: string): Promise<AuthResponse> {
    return this.request('/api/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({ provider, intent: 'signup', token }),
    });
  }

  async oauthSignin(provider: 'google', token: string): Promise<AuthResponse> {
    return this.request('/api/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({ provider, intent: 'signin', token }),
    });
  }

  async getMe(): Promise<{ user: User }> {
    return this.request('/api/auth/me');
  }

  // [EMAIL_VERIFICATION] Get user profile by ID
  async getUserProfile(userId: string): Promise<User> {
    return this.request(`/api/users/${userId}`);
  }

  // [EMAIL_VERIFICATION] Verify email with token
  async verifyEmail(token: string): Promise<{ message: string }> {
    return this.request('/api/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  // [EMAIL_VERIFICATION] Resend verification email
  async resendVerification(): Promise<{ message: string }> {
    return this.request('/api/auth/resend-verification', {
      method: 'POST',
    });
  }

  // Update current user's profile (requires email verification)
  async updateProfile(data: { name?: string; bio?: string; avatar?: string }): Promise<User> {
    return this.request('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getNiches(params?: { search?: string; page?: number; limit?: number }): Promise<PaginatedResponse<Niche>> {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    return this.request(`/api/niches?${searchParams.toString()}`);
  }

  async getNicheBySlug(slug: string): Promise<Niche | undefined> {
    const result = await this.getNiches();
    return result.data.find(n => n.slug === slug);
  }

  async suggestNiche(data: { name: string; description: string; exampleTags?: string[] }) {
    return this.request('/api/niches/suggest', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getReviews(
    nicheSlug: string,
    params?: { page?: number; limit?: number; sort?: string; filters?: ReviewFilters }
  ): Promise<PaginatedResponse<Review>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.sort) searchParams.set('sort', params.sort);
    if (params?.filters?.verified) searchParams.set('verified', 'true');
    if (params?.filters?.hasImages) searchParams.set('hasImages', 'true');
    if (params?.filters?.hasVideo) searchParams.set('hasVideo', 'true');
    return this.request(`/api/niches/${nicheSlug}/reviews?${searchParams.toString()}`);
  }

  async getReviewById(id: string): Promise<{ review: Review }> {
    return this.request(`/api/reviews/${id}`);
  }

  async createReview(data: {
    title: string;
    body: string;
    rating: number;
    nicheId: string;
    images: string[];
    video?: { provider: 'youtube' | 'vimeo'; videoId: string; url: string };
  }): Promise<{ review: Review }> {
    return this.request('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async search(q: string, type?: string): Promise<{ results: { reviews: Review[]; niches: Niche[]; users: User[] } }> {
    const searchParams = new URLSearchParams({ q });
    if (type) searchParams.set('type', type);
    return this.request(`/api/search?${searchParams.toString()}`);
  }

  async getPresignedUrl(filename: string, contentType: string): Promise<PresignedUrlResponse> {
    return this.request('/api/upload/presign', {
      method: 'POST',
      body: JSON.stringify({ filename, contentType }),
    });
  }

  async createReport(data: { targetType: string; targetId: string; reason: string; details?: string }) {
    return this.request('/api/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Admin methods
  async getAdminReports(): Promise<{ data: Report[] }> {
    return this.request('/api/admin/reports');
  }

  async getAdminUsers(): Promise<{ data: User[] }> {
    return this.request('/api/admin/users');
  }

  async getPendingNiches(): Promise<{ data: Niche[] }> {
    return this.request('/api/admin/niches/pending');
  }

  async getAuditLogs(): Promise<{ data: AuditLog[] }> {
    return this.request('/api/admin/audit-logs');
  }

  async getAnalyticsSummary(): Promise<AnalyticsSummary> {
    return this.request('/api/analytics/summary');
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;
