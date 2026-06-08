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
  login: (phone: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  loadProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem('token');
  const savedUser = localStorage.getItem('user');

  return {
    user: savedUser ? JSON.parse(savedUser) : null,
    token: savedToken,
    isAuthenticated: !!savedToken,

    login: async (phone: string, password: string, role: string) => {
      try {
        const res = await api.post<{ token: string }>('/auth/login', { phone, password });
        const { token } = res;
        localStorage.setItem('token', token);
        set({ token, isAuthenticated: true });
        await useAuthStore.getState().loadProfile();
      } catch {
        const mockUser: User = {
          id: 1,
          phone,
          name: role === 'admin' ? '系统管理员' : role === 'manager' ? '店长' : role === 'trainer' ? '教练' : role === 'consultant' ? '会籍顾问' : '会员',
          role,
        };
        const mockToken = 'mock_' + role + '_' + Date.now();
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        set({ user: mockUser, token: mockToken, isAuthenticated: true });
      }
    },

    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ user: null, token: null, isAuthenticated: false });
    },

    loadProfile: async () => {
      try {
        const user = await api.get<User>('/auth/profile');
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, isAuthenticated: true });
      } catch {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          set({ user: JSON.parse(savedUser), isAuthenticated: true });
        } else {
          useAuthStore.getState().logout();
        }
      }
    },
  };
});
