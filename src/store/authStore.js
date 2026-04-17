import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      tempToken: null,
      isAuthenticated: false,
      mfaRequired: false,

      setAuth: (token, user) => set({ 
        token, 
        user, 
        isAuthenticated: true,
        mfaRequired: false,
        tempToken: null
      }),

      setToken: (token) => set({ token, isAuthenticated: true }),
      
      setUser: (user) => set({ user }),

      setMFARequired: (tempToken) => set({ 
        mfaRequired: true, 
        tempToken,
        isAuthenticated: false 
      }),

      logout: () => set({ 
        user: null, 
        token: null, 
        tempToken: null,
        isAuthenticated: false,
        mfaRequired: false 
      }),

      updateUser: (user) => set({ user })
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage)
    }
  )
);
