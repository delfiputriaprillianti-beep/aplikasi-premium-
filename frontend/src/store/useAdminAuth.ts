import { create } from 'zustand';
import { ADMIN_TOKEN_KEY, api, ensureCsrfCookie } from '@/lib/api';
import type { AdminUser, ApiResponse } from '@/types';

interface AdminAuthState {
  admin: AdminUser | null;
  checked: boolean;
  loading: boolean;
  checkSession: () => Promise<boolean>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAdminAuth = create<AdminAuthState>((set) => ({
  admin: null,
  checked: false,
  loading: false,

  checkSession: async () => {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      set({ admin: null, checked: true, loading: false });
      return false;
    }

    set({ loading: true });
    try {
      const res = await api.get<ApiResponse<AdminUser>>('/admin/auth/me');
      set({ admin: res.data.data, checked: true, loading: false });
      return true;
    } catch {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      set({ admin: null, checked: true, loading: false });
      return false;
    }
  },

  login: async (email: string, password: string) => {
    set({ loading: true });
    try {
      await ensureCsrfCookie(true);
      const res = await api.post<ApiResponse<{ admin: AdminUser; token: string }>>('/admin/auth/login', {
        email,
        password,
      });
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.data.data.token);
      set({ admin: res.data.data.admin, checked: true, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post('/admin/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      set({ admin: null, checked: true, loading: false });
    }
  },
}));
