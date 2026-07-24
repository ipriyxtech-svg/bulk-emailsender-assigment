import { writable, derived } from 'svelte/store';
import { api, setStoredToken, removeStoredToken, getStoredToken } from '$lib/api/client';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
}

function createAuthStore() {
  const { subscribe, set, update } = writable<AuthState>({
    user: null,
    loading: false,
    initialized: false,
  });

  return {
    subscribe,
    checkAuth: async () => {
      update((s) => ({ ...s, loading: true }));

      // Fast path: no token = not logged in, skip network call
      const token = getStoredToken();
      if (!token) {
        update((s) => ({ ...s, user: null, loading: false, initialized: true }));
        return false;
      }

      try {
        const res = await api.get('/user/info');
        if (res.success && res.user) {
          update((s) => ({ ...s, user: res.user, loading: false, initialized: true }));
          return true;
        }
      } catch (err) {
        removeStoredToken();
      }
      update((s) => ({ ...s, user: null, loading: false, initialized: true }));
      return false;
    },
    login: async (email: string, password: string) => {
      update((s) => ({ ...s, loading: true }));
      try {
        const res = await api.post('/auth/login', { email, password });
        if (res.success && res.user) {
          if (res.token) setStoredToken(res.token);
          update((s) => ({ ...s, user: res.user, loading: false, initialized: true }));
          return { success: true, user: res.user };
        }
        throw new Error(res.message || 'Login failed');
      } catch (err: any) {
        update((s) => ({ ...s, loading: false }));
        throw err;
      }
    },
    register: async (email: string, name: string, password: string) => {
      update((s) => ({ ...s, loading: true }));
      try {
        const res = await api.post('/auth/register', { email, name, password });
        if (res.success && res.user) {
          if (res.token) setStoredToken(res.token);
          update((s) => ({ ...s, user: res.user, loading: false, initialized: true }));
          return { success: true, user: res.user };
        }
        throw new Error(res.message || 'Registration failed');
      } catch (err: any) {
        update((s) => ({ ...s, loading: false }));
        throw err;
      }
    },
    logout: async () => {
      try {
        await api.post('/auth/logout');
      } catch (e) {
        // ignore logout errors
      }
      removeStoredToken();
      set({ user: null, loading: false, initialized: true });
    }
  };
}

export const auth = createAuthStore();
export const isAuthenticated = derived(auth, ($auth) => !!$auth.user);
