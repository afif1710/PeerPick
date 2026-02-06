import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import { ReviewFilters } from '@/types/api';
import { useAuthStore } from '@/store';

// Auth hooks
export function useLogin() {
  const login = useAuthStore((state) => state.login);
  
  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const response = await apiClient.login(email, password);
      apiClient.setToken(response.accessToken);
      return response;
    },
    onSuccess: (data) => {
      login(data.user);
    },
  });
}

export function useSignup() {
  return useMutation({
    mutationFn: async ({ email, password, name }: { email: string; password: string; name: string }) => {
      return apiClient.signup(email, password, name);
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: () => apiClient.getMe(),
    enabled: isAuthenticated,
  });
}

// Niches hooks
export function useNiches(params?: { search?: string; page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['niches', params],
    queryFn: () => apiClient.getNiches(params),
  });
}

export function useNicheBySlug(slug: string) {
  return useQuery({
    queryKey: ['niche', slug],
    queryFn: () => apiClient.getNicheBySlug(slug),
    enabled: !!slug,
  });
}

export function useSuggestNiche() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiClient.suggestNiche.bind(apiClient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingNiches'] });
    },
  });
}

// Reviews hooks
export function useReviews(
  nicheSlug: string,
  params?: { page?: number; limit?: number; sort?: string; filters?: ReviewFilters }
) {
  return useQuery({
    queryKey: ['reviews', nicheSlug, params],
    queryFn: () => apiClient.getReviews(nicheSlug, params),
    enabled: !!nicheSlug,
  });
}

export function useReviewById(id: string) {
  return useQuery({
    queryKey: ['review', id],
    queryFn: () => apiClient.getReviewById(id),
    enabled: !!id,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: apiClient.createReview.bind(apiClient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
  });
}

// Search hook
export function useSearch(query: string, type?: string) {
  return useQuery({
    queryKey: ['search', query, type],
    queryFn: () => apiClient.search(query, type),
    enabled: query.length >= 2,
  });
}

// Upload hook
export function usePresignedUrl() {
  return useMutation({
    mutationFn: ({ filename, contentType }: { filename: string; contentType: string }) =>
      apiClient.getPresignedUrl(filename, contentType),
  });
}

// Report hook
export function useCreateReport() {
  return useMutation({
    mutationFn: apiClient.createReport.bind(apiClient),
  });
}

// Admin hooks
export function useAdminReports() {
  return useQuery({
    queryKey: ['adminReports'],
    queryFn: () => apiClient.getAdminReports(),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => apiClient.getAdminUsers(),
  });
}

export function usePendingNiches() {
  return useQuery({
    queryKey: ['pendingNiches'],
    queryFn: () => apiClient.getPendingNiches(),
  });
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => apiClient.getAuditLogs(),
  });
}

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analyticsSummary'],
    queryFn: () => apiClient.getAnalyticsSummary(),
  });
}
