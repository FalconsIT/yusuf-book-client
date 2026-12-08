import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const ADMIN_EMAIL = 'yusuf@gmail.com';
const ADMIN_PASS = 'Ali@1234';

export const useAuthStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      isAdminAuthenticated: false,
      adminUser: null,

      login: (email) =>
        set({
          isAuthenticated: true,
          user: { email, name: email.split('@')[0] },
        }),

      logout: () =>
        set({
          isAuthenticated: false,
          user: null,
        }),

      adminLogin: (email, password) => {
        const normalizedEmail = (email || '').trim().toLowerCase();
        if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASS) {
          set({
            isAdminAuthenticated: true,
            adminUser: { email: ADMIN_EMAIL, name: 'Admin' },
          });
          return { success: true };
        }
        return {
          success: false,
          error: 'Invalid admin email or password.',
        };
      },

      adminLogout: () =>
        set({
          isAdminAuthenticated: false,
          adminUser: null,
        }),
    }),
    {
      name: 'yusuf-auth',
    }
  )
);
