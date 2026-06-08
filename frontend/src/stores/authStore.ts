import { create } from 'zustand';
import { api } from '@/lib/api';

interface User {
  id: number;
  phone: string;
  name: string;
  role: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  loadProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem('token');

  return {
    user: null,
    token: savedToken,
    isAuthenticated: !!savedToken,

    login: async (phone: string, password: string) => {
      const res = await api.post<{ token: string }>('/auth/login', { phone, password });
      const { token } = res;
      localStorage.setItem('token', token);
      set({ token, isAuthenticated: true });
      await useAuthStore.getState().loadProfile();
    },

    logout: () => {
      localStorage.removeItem('token');
      set({ user: null, token: null, isAuthenticated: false });
    },

    loadProfile: async () => {
      try {
        const user = await api.get<User>('/auth/profile');
        set({ user, isAuthenticated: true });
      } catch {
        useAuthStore.getState().logout();
      }
    },
  };
});
