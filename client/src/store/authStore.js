import { create } from 'zustand';
import { api } from '../services/api.js';

export const useAuthStore = create((set) => ({
  // ---------- State ----------
  user: null,       // the logged-in host, or null if nobody is logged in
  status: 'idle',   // 'idle' → 'loading' → 'ready'  (has the start-up check finished?)

  // ---------- Actions ----------

  // Run once when the app starts: is someone already logged in (valid cookie)?
  checkAuth: async () => {
    set({ status: 'loading' });
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data.user, status: 'ready' });
    } catch {
      set({ user: null, status: 'ready' }); // 401 → simply not logged in
    }
  },

  // Errors (e.g. "Email is already registered") are NOT caught here —
  // they bubble up to the form, which shows them to the user.
  register: async (form) => {
    const { data } = await api.post('/auth/register', form);
    set({ user: data.user });
  },

  login: async (form) => {
    const { data } = await api.post('/auth/login', form);
    set({ user: data.user });
  },

  logout: async () => {
    await api.post('/auth/logout');
    set({ user: null });
  },
}));