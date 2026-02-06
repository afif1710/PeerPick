import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Notification, Review } from '@/types/api';
import { currentUser, notifications as seedNotifications } from '@/data/seed';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

interface UIState {
  sidebarOpen: boolean;
  authModalOpen: boolean;
  authModalView: 'login' | 'signup';
  composerOpen: boolean;
  searchOpen: boolean;
  lightboxOpen: boolean;
  lightboxImages: string[];
  lightboxIndex: number;
  toggleSidebar: () => void;
  openAuthModal: (view?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  openComposer: () => void;
  closeComposer: () => void;
  toggleSearch: () => void;
  openLightbox: (images: string[], index?: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: (index: number) => void;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

interface CartState {
  items: { reviewId: string; review: Review }[];
  savedReviews: Review[];
  addToSaved: (review: Review) => void;
  removeFromSaved: (reviewId: string) => void;
  isSaved: (reviewId: string) => boolean;
}

interface ToastState {
  toasts: { id: string; title: string; description?: string; type: 'success' | 'error' | 'info' }[];
  addToast: (toast: Omit<ToastState['toasts'][0], 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      login: (user) => set({ 
        user, 
        isAuthenticated: true, 
        isAdmin: user.role === 'admin' 
      }),
      logout: () => set({ 
        user: null, 
        isAuthenticated: false, 
        isAdmin: false 
      }),
      setUser: (user) => set({ 
        user, 
        isAdmin: user.role === 'admin' 
      }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  authModalOpen: false,
  authModalView: 'login',
  composerOpen: false,
  searchOpen: false,
  lightboxOpen: false,
  lightboxImages: [],
  lightboxIndex: 0,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  openAuthModal: (view = 'login') => set({ authModalOpen: true, authModalView: view }),
  closeAuthModal: () => set({ authModalOpen: false }),
  openComposer: () => set({ composerOpen: true }),
  closeComposer: () => set({ composerOpen: false }),
  toggleSearch: () => set((state) => ({ searchOpen: !state.searchOpen })),
  openLightbox: (images, index = 0) => set({ 
    lightboxOpen: true, 
    lightboxImages: images, 
    lightboxIndex: index 
  }),
  closeLightbox: () => set({ lightboxOpen: false }),
  setLightboxIndex: (index) => set({ lightboxIndex: index }),
}));

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: seedNotifications,
  unreadCount: seedNotifications.filter(n => !n.read).length,
  addNotification: (notification) => set((state) => ({
    notifications: [notification, ...state.notifications],
    unreadCount: state.unreadCount + 1,
  })),
  markAsRead: (id) => set((state) => ({
    notifications: state.notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ),
    unreadCount: Math.max(0, state.unreadCount - 1),
  })),
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
    unreadCount: 0,
  })),
  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));

export const useSavedStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      savedReviews: [],
      addToSaved: (review) => set((state) => ({
        savedReviews: [...state.savedReviews, review],
      })),
      removeFromSaved: (reviewId) => set((state) => ({
        savedReviews: state.savedReviews.filter(r => r.id !== reviewId),
      })),
      isSaved: (reviewId) => get().savedReviews.some(r => r.id === reviewId),
    }),
    {
      name: 'saved-storage',
    }
  )
);

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter(t => t.id !== id),
      }));
    }, 5000);
  },
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter(t => t.id !== id),
  })),
}));

// Demo login helper
export const demoLogin = () => {
  useAuthStore.getState().login(currentUser);
};

export const demoAdminLogin = () => {
  const adminUser = { ...currentUser, role: 'admin' as const, name: 'Admin User' };
  useAuthStore.getState().login(adminUser);
};
